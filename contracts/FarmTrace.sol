// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title FarmTrace
/// @notice Digitalizes one farm's daily walk-around notes into an on-chain,
///         tamper-proof history — organized by "Block" (a plot),
///         covering crops (vegetables, fruits).
/// @dev Designed for a SINGLE farm deployment. The deployer becomes the
///      farm admin (`owner`). Admin registers workers; workers log daily
///      observations, harvest/collection events, and market dispatches against
///      specific blocks.
contract FarmTrace {

    // ---------------------------------------------------------------------
    // STATE VARIABLES
    // ---------------------------------------------------------------------

    address public owner;          // farm admin (e.g. the farm manager/owner)
    string  public farmName;       // e.g. "Greenfield Family Farm"
    uint256 public blockCount;     // total blocks ever created
    uint256 public logCount;       // total daily log entries ever written
    uint256 public harvestCount;   // total harvest/collection events ever written
    uint256 public transferCount;   // total farm-to-market transfer events ever written

    enum BlockType { Vegetable, Fruit, Other }

    struct Block_ {
        uint256 id;
        string  name;        // e.g. "Block A - Tomato Plot", "Apple Orchard"
        BlockType blockType;
        bool    active;       // can be retired without deleting history
        uint256 createdAt;
    }

    struct Lot_ {
        uint256 id;
        uint256 blockId;
        string name;         // e.g. "Lot A01"
        bool active;
        uint256 createdAt;
    }

    // A daily walk-around note: quality, condition, free-text remarks.
    struct DailyLog {
        uint256 id;
        uint256 blockId;
        uint256 lotId;
        address worker;
        uint256 timestamp;
        string dateStr;
        string weather;
        string cropType;
        string activities;
        string inputsUsed;
        string observations;
        uint8  qualityScore;
        string note;
        string photoHash;
    }
    // A harvest (crops) or collection (eggs, etc.) / output event.
    struct HarvestRecord {
        uint256 id;
        uint256 blockId;
        uint256 lotId;
        address worker;
        uint256 timestamp;
        uint256 quantity;     // e.g. kg of tomatoes, bunches of bananas
        string  unit;         // "kg", "bunches", "boxes"
        string  qualityGrade; // e.g. "A", "B", "Reject"
    }

    struct MarketTransferRecord {
        uint256 id;
        uint256 blockId;
        uint256 lotId;
        address worker;
        uint256 timestamp;
        uint256 quantity;
        string  unit;
        string  destination;
        string  note;
    }

    uint256 public lotCount;
    mapping(uint256 => Block_) public blocks;
    mapping(uint256 => Lot_) public lots;
    mapping(uint256 => uint256[]) public blockToLotIds;
    mapping(address => bool) public registeredWorkers;

    mapping(uint256 => DailyLog) public dailyLogs;          // logId => log
    mapping(uint256 => uint256[]) public lotToLogIds;      // lotId => [logId,...]

    mapping(uint256 => HarvestRecord) public harvestRecords; // harvestId => record
    mapping(uint256 => uint256[]) public lotToHarvestIds;  // lotId => [harvestId,...]

    mapping(uint256 => MarketTransferRecord) public marketTransfers; // transferId => record
    mapping(uint256 => uint256[]) public lotToTransferIds;          // lotId => [transferId,...]

    // ---------------------------------------------------------------------
    // EVENTS
    // ---------------------------------------------------------------------

    event WorkerRegistered(address indexed worker);
    event WorkerRemoved(address indexed worker);
    event BlockCreated(uint256 indexed blockId, string name, BlockType blockType);
    event BlockRetired(uint256 indexed blockId);
    event LotCreated(uint256 indexed blockId, uint256 indexed lotId, string name);
    event LotRetired(uint256 indexed lotId);
    event DailyLogAdded(uint256 indexed logId, uint256 indexed blockId, uint256 indexed lotId, address worker, uint8 qualityScore, string weather, string activities, string photoHash);
    event HarvestRecorded(uint256 indexed harvestId, uint256 indexed blockId, uint256 indexed lotId, address worker, uint256 quantity, string unit);
    event MarketTransferRecorded(uint256 indexed transferId, uint256 indexed blockId, uint256 indexed lotId, address worker, uint256 quantity, string unit, string destination);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);

    // ---------------------------------------------------------------------
    // ACCESS CONTROL
    // ---------------------------------------------------------------------

    modifier onlyOwner() {
        require(msg.sender == owner, "TrokTrok: not the farm admin");
        _;
    }

    modifier onlyWorker() {
        require(registeredWorkers[msg.sender] || msg.sender == owner, "TrokTrok: not a registered worker");
        _;
    }

    modifier blockExists(uint256 _blockId) {
        require(_blockId > 0 && _blockId <= blockCount, "TrokTrok: block does not exist");
        _;
    }

    modifier blockIsActive(uint256 _blockId) {
        require(blocks[_blockId].active, "TrokTrok: block is retired");
        _;
    }

    modifier lotExists(uint256 _lotId) {
        require(_lotId > 0 && _lotId <= lotCount, "TrokTrok: lot does not exist");
        _;
    }

    modifier lotIsActive(uint256 _lotId) {
        require(lots[_lotId].active, "TrokTrok: lot is retired");
        _;
    }

    // ---------------------------------------------------------------------
    // CONSTRUCTOR
    // ---------------------------------------------------------------------

    constructor(string memory _farmName) {
        owner = msg.sender;
        farmName = _farmName;
    }

    // ---------------------------------------------------------------------
    // ADMIN: WORKERS & BLOCKS
    // ---------------------------------------------------------------------

    function registerWorker(address _worker) external onlyOwner {
        require(_worker != address(0), "FarmTrace: zero address");
        registeredWorkers[_worker] = true;
        emit WorkerRegistered(_worker);
    }

    function removeWorker(address _worker) external onlyOwner {
        registeredWorkers[_worker] = false;
        emit WorkerRemoved(_worker);
    }

    /// @notice Create a new block — a vegetable plot, the fruit orchard, etc.
    function createBlock(string memory _name, BlockType _blockType) external onlyOwner returns (uint256) {
        require(bytes(_name).length > 0, "FarmTrace: name required");
        blockCount += 1;
        uint256 newId = blockCount;

        blocks[newId] = Block_({
            id: newId,
            name: _name,
            blockType: _blockType,
            active: true,
            createdAt: block.timestamp
        });

        emit BlockCreated(newId, _name, _blockType);
        return newId;
    }

    /// @notice Retire a block (e.g. plot taken out of use) without erasing its history.
    function retireBlock(uint256 _blockId) external onlyOwner blockExists(_blockId) {
        blocks[_blockId].active = false;
        emit BlockRetired(_blockId);
    }

    function createLot(uint256 _blockId, string memory _name) external onlyOwner blockExists(_blockId) returns (uint256) {
        require(bytes(_name).length > 0, "TrokTrok: name required");
        lotCount += 1;
        uint256 newId = lotCount;

        lots[newId] = Lot_({
            id: newId,
            blockId: _blockId,
            name: _name,
            active: true,
            createdAt: block.timestamp
        });

        blockToLotIds[_blockId].push(newId);
        emit LotCreated(_blockId, newId, _name);
        return newId;
    }

    function retireLot(uint256 _lotId) external onlyOwner lotExists(_lotId) {
        lots[_lotId].active = false;
        emit LotRetired(_lotId);
    }

    function transferOwnership(address _newOwner) external onlyOwner {
        require(_newOwner != address(0), "TrokTrok: zero address");
        emit OwnershipTransferred(owner, _newOwner);
        owner = _newOwner;
    }

    // ---------------------------------------------------------------------
    // CORE: WORKER DAILY LOGS  (replaces the paper notebook walk-around)
    // ---------------------------------------------------------------------

    struct DailyLogInput {
        uint256 blockId;
        uint256 lotId;
        string dateStr;
        string weather;
        string cropType;
        string activities;
        string inputsUsed;
        string observations;
        uint8 qualityScore;
        string note;
        string photoHash;
    }

    /// @notice Worker logs today's observation for a lot.
    function addDailyLog(DailyLogInput memory input) external onlyWorker blockExists(input.blockId) blockIsActive(input.blockId) lotExists(input.lotId) lotIsActive(input.lotId) returns (uint256) {
        require(input.qualityScore >= 1 && input.qualityScore <= 5, "TrokTrok: qualityScore must be 1-5");
        require(lots[input.lotId].blockId == input.blockId, "TrokTrok: lot does not belong to block");

        logCount += 1;
        uint256 newId = logCount;

        dailyLogs[newId] = DailyLog({
            id: newId,
            blockId: input.blockId,
            lotId: input.lotId,
            worker: msg.sender,
            timestamp: block.timestamp,
            dateStr: input.dateStr,
            weather: input.weather,
            cropType: input.cropType,
            activities: input.activities,
            inputsUsed: input.inputsUsed,
            observations: input.observations,
            qualityScore: input.qualityScore,
            note: input.note,
            photoHash: input.photoHash
        });

        lotToLogIds[input.lotId].push(newId);

        emit DailyLogAdded(newId, input.blockId, input.lotId, msg.sender, input.qualityScore, input.weather, input.activities, input.photoHash);
        return newId;
    }

    // ---------------------------------------------------------------------
    // CORE: HARVEST / COLLECTION RECORDS
    // ---------------------------------------------------------------------

    /// @notice Record a harvest (vegetables/fruits).
    function recordHarvest(
        uint256 _blockId,
        uint256 _lotId,
        uint256 _quantity,
        string memory _unit,
        string memory _qualityGrade
    ) external onlyWorker blockExists(_blockId) blockIsActive(_blockId) lotExists(_lotId) lotIsActive(_lotId) returns (uint256) {
        require(_quantity > 0, "TrokTrok: quantity must be > 0");
        require(lots[_lotId].blockId == _blockId, "TrokTrok: lot does not belong to block");

        harvestCount += 1;
        uint256 newId = harvestCount;

        harvestRecords[newId] = HarvestRecord({
            id: newId,
            blockId: _blockId,
            lotId: _lotId,
            worker: msg.sender,
            timestamp: block.timestamp,
            quantity: _quantity,
            unit: _unit,
            qualityGrade: _qualityGrade
        });

        lotToHarvestIds[_lotId].push(newId);

        emit HarvestRecorded(newId, _blockId, _lotId, msg.sender, _quantity, _unit);
        return newId;
    }

    /// @notice Record the final step from farm to market for a lot's output.
    function recordMarketTransfer(
        uint256 _blockId,
        uint256 _lotId,
        uint256 _quantity,
        string memory _unit,
        string memory _destination,
        string memory _note
    ) external onlyWorker blockExists(_blockId) blockIsActive(_blockId) lotExists(_lotId) lotIsActive(_lotId) returns (uint256) {
        require(_quantity > 0, "TrokTrok: quantity must be > 0");
        require(bytes(_destination).length > 0, "TrokTrok: destination required");
        require(lots[_lotId].blockId == _blockId, "TrokTrok: lot does not belong to block");

        transferCount += 1;
        uint256 newId = transferCount;

        marketTransfers[newId] = MarketTransferRecord({
            id: newId,
            blockId: _blockId,
            lotId: _lotId,
            worker: msg.sender,
            timestamp: block.timestamp,
            quantity: _quantity,
            unit: _unit,
            destination: _destination,
            note: _note
        });

        lotToTransferIds[_lotId].push(newId);

        emit MarketTransferRecorded(newId, _blockId, _lotId, msg.sender, _quantity, _unit, _destination);
        return newId;
    }

    // ---------------------------------------------------------------------
    // READ / RETRIEVAL HELPERS
    // ---------------------------------------------------------------------

    function getBlock(uint256 _blockId) external view blockExists(_blockId) returns (Block_ memory) {
        return blocks[_blockId];
    }

    function getLot(uint256 _lotId) external view lotExists(_lotId) returns (Lot_ memory) {
        return lots[_lotId];
    }

    function getLotIdsForBlock(uint256 _blockId) external view blockExists(_blockId) returns (uint256[] memory) {
        return blockToLotIds[_blockId];
    }

    /// @notice Get all daily-log IDs for a lot (then fetch each with getDailyLog).
    function getLogIdsForLot(uint256 _lotId) external view lotExists(_lotId) returns (uint256[] memory) {
        return lotToLogIds[_lotId];
    }

    function getDailyLog(uint256 _logId) external view returns (DailyLog memory) {
        require(_logId > 0 && _logId <= logCount, "TrokTrok: log does not exist");
        return dailyLogs[_logId];
    }

    /// @notice Get all harvest-record IDs for a lot.
    function getHarvestIdsForLot(uint256 _lotId) external view lotExists(_lotId) returns (uint256[] memory) {
        return lotToHarvestIds[_lotId];
    }

    function getHarvestRecord(uint256 _harvestId) external view returns (HarvestRecord memory) {
        require(_harvestId > 0 && _harvestId <= harvestCount, "TrokTrok: harvest record does not exist");
        return harvestRecords[_harvestId];
    }

    /// @notice Get all market-transfer IDs for a lot.
    function getTransferIdsForLot(uint256 _lotId) external view lotExists(_lotId) returns (uint256[] memory) {
        return lotToTransferIds[_lotId];
    }

    function getMarketTransfer(uint256 _transferId) external view returns (MarketTransferRecord memory) {
        require(_transferId > 0 && _transferId <= transferCount, "TrokTrok: transfer record does not exist");
        return marketTransfers[_transferId];
    }

    function isWorker(address _addr) external view returns (bool) {
        return registeredWorkers[_addr];
    }
}
