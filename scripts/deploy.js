// scripts/deploy.js
// Deploys FarmTrace to a running hardhat node (http://127.0.0.1:8545),
// seeds initial data, and saves connection info to backend/deployed.json.
//
// Run: npx hardhat run scripts/deploy.js --network localhost

const hre = require("hardhat");
const fs  = require("fs");
const path = require("path");

// Hardhat's well-known deterministic default private keys (accounts 1-3)
const WORKER_PRIVATE_KEYS = [
  "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d",
  "0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a",
  "0x7c852118294e51e653712a81e05800f419141751be58f605c371e15141b007a6",
];

async function main() {
  const [admin, worker1, worker2, worker3] = await hre.ethers.getSigners();

  // ── Deploy ──────────────────────────────────────────────────────────────
  console.log("  Deploying FarmTrace contract...");
  const FarmTrace = await hre.ethers.getContractFactory("FarmTrace", admin);
  const contract  = await FarmTrace.deploy("TrokTrok - ត្រុកៗ");
  await contract.waitForDeployment();
  const contractAddress = await contract.getAddress();
  console.log(`  Contract address: ${contractAddress}`);

  // ── Register workers ────────────────────────────────────────────────────
  await (await contract.registerWorker(worker1.address)).wait();
  await (await contract.registerWorker(worker2.address)).wait();
  await (await contract.registerWorker(worker3.address)).wait();

  // ── Seed blocks & lots ──────────────────────────────────────────────────
  await (await contract.createBlock("Block A - Tomato and Leafy Greens", 0)).wait();
  await (await contract.createBlock("Apple Orchard", 1)).wait();
  await (await contract.createBlock("Strawberry Field", 1)).wait();
  await (await contract.createLot(1, "Lot A01")).wait();
  await (await contract.createLot(2, "Lot B01")).wait();
  await (await contract.createLot(3, "Lot C01")).wait();

  // ── Seed daily logs ─────────────────────────────────────────────────────
  const w1 = contract.connect(worker1);
  const w2 = contract.connect(worker2);

  await (await w1.addDailyLog({ blockId:1, lotId:1, dateStr:"2026-07-14", weather:"Sunny",    cropType:"Tomato",     activities:"Maintenance", inputsUsed:"", observations:"Tomatoes look healthy, slight yellowing on edge plants.", qualityScore:4, note:"", photoHash:"" })).wait();
  await (await w1.addDailyLog({ blockId:2, lotId:2, dateStr:"2026-07-14", weather:"Sunny",    cropType:"Apple",      activities:"Maintenance", inputsUsed:"", observations:"Apple trees in good condition, no pest signs.",            qualityScore:5, note:"", photoHash:"" })).wait();
  await (await w2.addDailyLog({ blockId:3, lotId:3, dateStr:"2026-07-14", weather:"Overcast", cropType:"Strawberry", activities:"Harvesting",  inputsUsed:"", observations:"Strawberries are ripening fast.",                        qualityScore:4, note:"", photoHash:"" })).wait();

  // ── Seed harvests ───────────────────────────────────────────────────────
  await (await w1.recordHarvest(1, 1, 25,  "kg",      "A")).wait();
  await (await w1.recordHarvest(2, 2, 50,  "boxes",   "A")).wait();
  await (await w2.recordHarvest(3, 3, 100, "punnets", "A")).wait();

  // ── Seed market transfers ────────────────────────────────────────────────
  await (await w1.recordMarketTransfer(1, 1, 25, "kg",    "Central Market", "Packed and dispatched to market")).wait();
  await (await w1.recordMarketTransfer(2, 2, 50, "boxes", "Central Market", "Loaded onto morning truck")).wait();

  console.log("  Sample data seeded.");

  // ── Save deployment info ─────────────────────────────────────────────────
  const deployed = {
    contractAddress,
    adminAddress: admin.address,
    rpcUrl: "http://127.0.0.1:8545",
    chainId: 31337,
    workers: [
      { key: "worker-1", label: "Worker 1", address: worker1.address },
      { key: "worker-2", label: "Worker 2", address: worker2.address },
      { key: "worker-3", label: "Worker 3", address: worker3.address },
    ],
    // These are Hardhat's PUBLIC test keys — never use on mainnet
    workerPrivateKeys: WORKER_PRIVATE_KEYS,
  };

  const outPath = path.join(__dirname, "../backend/deployed.json");
  fs.writeFileSync(outPath, JSON.stringify(deployed, null, 2));
  console.log(`  Saved to backend/deployed.json`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
