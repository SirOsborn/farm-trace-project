// backend/services/contractService.js
// Connects to the running Hardhat node (http://127.0.0.1:8545) using
// regular ethers.js — no hardhat runtime dependency.
// Contract address and signer keys are loaded from backend/deployed.json
// which is written by scripts/deploy.js.

const { ethers } = require("ethers");
const path = require("path");
const fs   = require("fs");

// Hardhat account #0 — the admin/deployer (well-known test key, NOT for mainnet)
const ADMIN_PRIVATE_KEY = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";

let contract = null;
let admin    = null;
let workers  = [];

async function initContract() {
  const deployedPath = path.join(__dirname, "../deployed.json");
  if (!fs.existsSync(deployedPath)) {
    throw new Error(
      "backend/deployed.json not found.\n" +
      "Make sure the Hardhat node is running and the deploy script has completed."
    );
  }

  const deployed = JSON.parse(fs.readFileSync(deployedPath, "utf8"));

  const artifactPath = path.join(
    __dirname,
    "../../artifacts/contracts/FarmTrace.sol/FarmTrace.json"
  );
  if (!fs.existsSync(artifactPath)) {
    throw new Error(
      "ABI artifact not found. Run 'npm run compile' before starting the backend."
    );
  }
  const { abi } = JSON.parse(fs.readFileSync(artifactPath, "utf8"));

  const provider = new ethers.JsonRpcProvider(deployed.rpcUrl || "http://127.0.0.1:8545");

  // Admin signer (Hardhat account #0)
  admin = new ethers.Wallet(ADMIN_PRIVATE_KEY, provider);

  // Worker signers (Hardhat accounts #1-3)
  workers = deployed.workers.map((w, i) => ({
    key:     w.key,
    label:   w.label,
    address: w.address,
    signer:  new ethers.Wallet(deployed.workerPrivateKeys[i], provider),
  }));

  // Contract bound to admin signer for read-only and admin write calls
  contract = new ethers.Contract(deployed.contractAddress, abi, admin);

  console.log(`Contract connected at ${deployed.contractAddress}`);
}

// No-op — data is already seeded by scripts/deploy.js
async function seedData() {
  // Seeding is done in the deploy script. Nothing to do here.
}

function toNumber(bigint) {
  return Number(bigint);
}

async function getContract() { return contract; }
async function getAdmin()    { return admin; }
async function getWorkers()  { return workers; }

async function getWorkerByRole(role) {
  const worker = workers.find((w) => w.key === role);
  if (!worker) throw new Error("Worker not found: " + role);
  return worker;
}

async function serializeBlock(id) {
  const block  = await contract.getBlock(id);
  const filter = contract.filters.BlockCreated(id);
  const events = await contract.queryFilter(filter);
  const txHash = events.length > 0 ? events[0].transactionHash : null;
  return {
    id:        toNumber(block.id),
    name:      block.name,
    blockType: toNumber(block.blockType),
    active:    block.active,
    createdAt: toNumber(block.createdAt),
    txHash,
  };
}

async function serializeLot(id) {
  const lot    = await contract.getLot(id);
  const filter = contract.filters.LotCreated(null, id);
  const events = await contract.queryFilter(filter);
  const txHash = events.length > 0 ? events[0].transactionHash : null;
  return {
    id:        toNumber(lot.id),
    blockId:   toNumber(lot.blockId),
    name:      lot.name,
    active:    lot.active,
    createdAt: toNumber(lot.createdAt),
    txHash,
  };
}

async function serializeLog(id) {
  const log    = await contract.getDailyLog(id);
  const filter = contract.filters.DailyLogAdded(id);
  const events = await contract.queryFilter(filter);
  const txHash = events.length > 0 ? events[0].transactionHash : null;
  return {
    id:           toNumber(log.id),
    blockId:      toNumber(log.blockId),
    lotId:        toNumber(log.lotId),
    worker:       log.worker,
    timestamp:    toNumber(log.timestamp),
    dateStr:      log.dateStr,
    weather:      log.weather,
    cropType:     log.cropType,
    activities:   log.activities,
    inputsUsed:   log.inputsUsed,
    observations: log.observations,
    qualityScore: toNumber(log.qualityScore),
    note:         log.note,
    photoHash:    log.photoHash,
    txHash,
  };
}

async function serializeHarvest(id) {
  const rec    = await contract.getHarvestRecord(id);
  const filter = contract.filters.HarvestRecorded(id);
  const events = await contract.queryFilter(filter);
  const txHash = events.length > 0 ? events[0].transactionHash : null;
  return {
    id:           toNumber(rec.id),
    blockId:      toNumber(rec.blockId),
    lotId:        toNumber(rec.lotId),
    worker:       rec.worker,
    timestamp:    toNumber(rec.timestamp),
    quantity:     toNumber(rec.quantity),
    unit:         rec.unit,
    qualityGrade: rec.qualityGrade,
    txHash,
  };
}

async function serializeTransfer(id) {
  const rec    = await contract.getMarketTransfer(id);
  const filter = contract.filters.MarketTransferRecorded(id);
  const events = await contract.queryFilter(filter);
  const txHash = events.length > 0 ? events[0].transactionHash : null;
  return {
    id:          toNumber(rec.id),
    blockId:     toNumber(rec.blockId),
    lotId:       toNumber(rec.lotId),
    worker:      rec.worker,
    timestamp:   toNumber(rec.timestamp),
    quantity:    toNumber(rec.quantity),
    unit:        rec.unit,
    destination: rec.destination,
    note:        rec.note,
    txHash,
  };
}

module.exports = {
  initContract,
  seedData,
  getContract,
  getAdmin,
  getWorkers,
  getWorkerByRole,
  serializeBlock,
  serializeLot,
  serializeLog,
  serializeHarvest,
  serializeTransfer,
  toNumber,
};
