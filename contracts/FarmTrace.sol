// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title FarmTrace
/// @notice Digitalizes one farm's daily walk-around notes into an on-chain,
///         tamper-proof history — organized by "Block" (a plot or pen),
///         covering crops (vegetables, banana) and livestock (pig, goose, chicken).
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

    enum BlockType { Vegetable, Banana, Pig, Goose, Chicken, Other }

    struct Block_ {
        uint256 id;
        string  name;        // e.g. "Block A - Tomato Plot", "Pig Pen 2"
        BlockType blockType;
        bool    active;       // can be retired without deleting history
        uint256 createdAt;
    }

    // A daily walk-around note: quality, condition, free-text remarks.
    struct DailyLog {
        uint256 id;
        uint256 blockId;
        address worker;
        uint256 timestamp;
        uint8   qualityScore; // 1-5 simple rating a worker can give at a glance
        string  note;         // free text, e.g. "yellowing leaves, watered extra"
    }

    // A harvest (crops) or collection (eggs, etc.) / output event.
    struct HarvestRecord {
        uint256 id;
        uint256 blockId;
        address worker;
        uint256 timestamp;
        uint256 quantity;     // e.g. kg of tomatoes, count of eggs, head of chicken
        string  unit;         // "kg", "bunches", "eggs", "heads"
        string  qualityGrade; // e.g. "A", "B", "Reject"
    }

    struct MarketTransferRecord {
        uint256 id;
        uint256 blockId;
        address worker;
        uint256 timestamp;
        uint256 quantity;
        string  unit;
        string  destination;
        string  note;
    }

    mapping(uint256 => Block_) public blocks;
    mapping(address => bool) public registeredWorkers;

    mapping(uint256 => DailyLog) public dailyLogs;          // logId => log
    mapping(uint256 => uint256[]) public blockToLogIds;      // blockId => [logId,...]

    mapping(uint256 => HarvestRecord) public harvestRecords; // harvestId => record
    mapping(uint256 => uint256[]) public blockToHarvestIds;  // blockId => [harvestId,...]

    mapping(uint256 => MarketTransferRecord) public marketTransfers; // transferId => record
    mapping(uint256 => uint256[]) public blockToTransferIds;          // blockId => [transferId,...]

    // ---------------------------------------------------------------------
    // EVENTS
    // ---------------------------------------------------------------------

    event WorkerRegistered(address indexed worker);
    event WorkerRemoved(address indexed worker);
    event BlockCreated(uint256 indexed blockId, string name, BlockType blockType);
    event BlockRetired(uint256 indexed blockId);
    event DailyLogAdded(uint256 indexed logId, uint256 indexed blockId, address indexed worker, uint8 qualityScore);
    event HarvestRecorded(uint256 indexed harvestId, uint256 indexed blockId, address indexed worker, uint256 quantity, string unit);
    event MarketTransferRecorded(uint256 indexed transferId, uint256 indexed blockId, address indexed worker, uint256 quantity, string unit, string destination);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);

    // ---------------------------------------------------------------------
    // ACCESS CONTROL
    // ---------------------------------------------------------------------

    modifier onlyOwner() {
        require(msg.sender == owner, "FarmTrace: not the farm admin");
        _;
    }

    modifier onlyWorker() {
        require(registeredWorkers[msg.sender] || msg.sender == owner, "FarmTrace: not a registered worker");
        _;
    }

    modifier blockExists(uint256 _blockId) {
        require(_blockId > 0 && _blockId <= blockCount, "FarmTrace: block does not exist");
        _;
    }

    modifier blockIsActive(uint256 _blockId) {
        require(blocks[_blockId].active, "FarmTrace: block is retired");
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

    /// @notice Create a new block — a vegetable plot, the banana grove, the pig pen, etc.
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

    function transferOwnership(address _newOwner) external onlyOwner {
        require(_newOwner != address(0), "FarmTrace: zero address");
        emit OwnershipTransferred(owner, _newOwner);
        owner = _newOwner;
    }

    // ---------------------------------------------------------------------
    // CORE: WORKER DAILY LOGS  (replaces the paper notebook walk-around)
    // ---------------------------------------------------------------------

    /// @notice Worker logs today's observation for a block.
    /// @param _qualityScore Simple 1-5 rating (1 = poor, 5 = excellent).
    function addDailyLog(
        uint256 _blockId,
        uint8 _qualityScore,
        string memory _note
    ) external onlyWorker blockExists(_blockId) blockIsActive(_blockId) returns (uint256) {
        require(_qualityScore >= 1 && _qualityScore <= 5, "FarmTrace: qualityScore must be 1-5");

        logCount += 1;
        uint256 newId = logCount;

        dailyLogs[newId] = DailyLog({
            id: newId,
            blockId: _blockId,
            worker: msg.sender,
            timestamp: block.timestamp,
            qualityScore: _qualityScore,
            note: _note
        });

        blockToLogIds[_blockId].push(newId);

        emit DailyLogAdded(newId, _blockId, msg.sender, _qualityScore);
        return newId;
    }

    // ---------------------------------------------------------------------
    // CORE: HARVEST / COLLECTION RECORDS
    // ---------------------------------------------------------------------

    /// @notice Record a harvest (vegetables/banana) or collection (eggs) or output (livestock).
    function recordHarvest(
        uint256 _blockId,
        uint256 _quantity,
        string memory _unit,
        string memory _qualityGrade
    ) external onlyWorker blockExists(_blockId) blockIsActive(_blockId) returns (uint256) {
        require(_quantity > 0, "FarmTrace: quantity must be > 0");

        harvestCount += 1;
        uint256 newId = harvestCount;

        harvestRecords[newId] = HarvestRecord({
            id: newId,
            blockId: _blockId,
            worker: msg.sender,
            timestamp: block.timestamp,
            quantity: _quantity,
            unit: _unit,
            qualityGrade: _qualityGrade
        });

        blockToHarvestIds[_blockId].push(newId);

        emit HarvestRecorded(newId, _blockId, msg.sender, _quantity, _unit);
        return newId;
    }

    /// @notice Record the final step from farm to market for a block's output.
    function recordMarketTransfer(
        uint256 _blockId,
        uint256 _quantity,
        string memory _unit,
        string memory _destination,
        string memory _note
    ) external onlyWorker blockExists(_blockId) blockIsActive(_blockId) returns (uint256) {
        require(_quantity > 0, "FarmTrace: quantity must be > 0");
        require(bytes(_destination).length > 0, "FarmTrace: destination required");

        transferCount += 1;
        uint256 newId = transferCount;

        marketTransfers[newId] = MarketTransferRecord({
            id: newId,
            blockId: _blockId,
            worker: msg.sender,
            timestamp: block.timestamp,
            quantity: _quantity,
            unit: _unit,
            destination: _destination,
            note: _note
        });

        blockToTransferIds[_blockId].push(newId);

        emit MarketTransferRecorded(newId, _blockId, msg.sender, _quantity, _unit, _destination);
        return newId;
    }

    // ---------------------------------------------------------------------
    // READ / RETRIEVAL HELPERS
    // ---------------------------------------------------------------------

    function getBlock(uint256 _blockId) external view blockExists(_blockId) returns (Block_ memory) {
        return blocks[_blockId];
    }

    /// @notice Get all daily-log IDs for a block (then fetch each with getDailyLog).
    function getLogIdsForBlock(uint256 _blockId) external view blockExists(_blockId) returns (uint256[] memory) {
        return blockToLogIds[_blockId];
    }

    function getDailyLog(uint256 _logId) external view returns (DailyLog memory) {
        require(_logId > 0 && _logId <= logCount, "FarmTrace: log does not exist");
        return dailyLogs[_logId];
    }

    /// @notice Get all harvest-record IDs for a block.
    function getHarvestIdsForBlock(uint256 _blockId) external view blockExists(_blockId) returns (uint256[] memory) {
        return blockToHarvestIds[_blockId];
    }

    function getHarvestRecord(uint256 _harvestId) external view returns (HarvestRecord memory) {
        require(_harvestId > 0 && _harvestId <= harvestCount, "FarmTrace: harvest record does not exist");
        return harvestRecords[_harvestId];
    }

    /// @notice Get all market-transfer IDs for a block.
    function getTransferIdsForBlock(uint256 _blockId) external view blockExists(_blockId) returns (uint256[] memory) {
        return blockToTransferIds[_blockId];
    }

    function getMarketTransfer(uint256 _transferId) external view returns (MarketTransferRecord memory) {
        require(_transferId > 0 && _transferId <= transferCount, "FarmTrace: transfer record does not exist");
        return marketTransfers[_transferId];
    }

    function isWorker(address _addr) external view returns (bool) {
        return registeredWorkers[_addr];
    }
}
