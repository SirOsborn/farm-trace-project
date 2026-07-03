// scripts/deploy_and_demo.js
//
// This script:
//  1. Deploys FarmTrace for ONE farm.
//  2. Creates blocks matching a real small mixed farm:
//     - Vegetable plots
//     - Banana grove
//     - Pig pen, Goose pen, Chicken coop
//  3. Registers a worker.
//  4. Simulates a day's worth of walk-around notes + a harvest/collection event.
//
// Run with Hardhat:
//   npx hardhat run scripts/deploy_and_demo.js --network <your-network>
//
// Or adapt the same calls in Remix's "Deploy & Run Transactions" tab.

const hre = require("hardhat");

async function main() {
  const [admin, worker1] = await hre.ethers.getSigners();

  console.log("Deploying FarmTrace as admin:", admin.address);

  const FarmTrace = await hre.ethers.getContractFactory("FarmTrace");
  const farm = await FarmTrace.deploy("My Family Farm");
  await farm.waitForDeployment();

  console.log("FarmTrace deployed at:", await farm.getAddress());

  // --- 1. Register a worker (the person who walks the farm daily) ---
  await farm.registerWorker(worker1.address);
  console.log("Registered worker:", worker1.address);

  // --- 2. Create blocks for each area of the farm ---
  // BlockType enum: 0=Vegetable, 1=Banana, 2=Pig, 3=Goose, 4=Chicken, 5=Other
  const txA = await farm.createBlock("Block A - Tomato & Leafy Greens", 0);
  await txA.wait();

  const txB = await farm.createBlock("Block B - Banana Grove", 1);
  await txB.wait();

  const txC = await farm.createBlock("Pig Pen 1", 2);
  await txC.wait();

  const txD = await farm.createBlock("Goose Pen", 3);
  await txD.wait();

  const txE = await farm.createBlock("Chicken Coop", 4);
  await txE.wait();

  console.log("Created 5 blocks. Total blocks:", (await farm.blockCount()).toString());

  // --- 3. Worker logs today's walk-around notes (replaces the paper notebook) ---
  const farmAsWorker = farm.connect(worker1);

  await farmAsWorker.addDailyLog(1, 4, "Tomatoes look healthy, slight yellowing on 2 plants near the edge.");
  await farmAsWorker.addDailyLog(2, 5, "Banana grove in good condition, no pest signs.");
  await farmAsWorker.addDailyLog(3, 3, "Pigs slightly less active today, checked feed and water - both fine.");
  await farmAsWorker.addDailyLog(4, 5, "Geese healthy and active.");
  await farmAsWorker.addDailyLog(5, 4, "Chickens fine, one hen looks a bit lethargic - monitoring.");

  console.log("Logged 5 daily entries. Total logs:", (await farm.logCount()).toString());

  // --- 4. Record a harvest/collection event ---
  await farmAsWorker.recordHarvest(1, 25, "kg", "A"); // 25kg of Grade A vegetables
  await farmAsWorker.recordHarvest(2, 10, "bunches", "A"); // 10 bunches of bananas
  await farmAsWorker.recordHarvest(5, 18, "eggs", "A"); // 18 eggs collected today
  await farmAsWorker.recordMarketTransfer(1, 25, "kg", "Central Market", "Packed and dispatched to market");
  await farmAsWorker.recordMarketTransfer(2, 10, "bunches", "Central Market", "Bananas sent out with morning truck");

  console.log("Recorded 3 harvest/collection events. Total:", (await farm.harvestCount()).toString());
  console.log("Recorded 2 market transfers. Total:", (await farm.transferCount()).toString());

  // --- 5. Read back the history for Block A (Vegetables) ---
  const logIds = await farm.getLogIdsForBlock(1);
  console.log("\nDaily log history for Block A:");
  for (const id of logIds) {
    const log = await farm.getDailyLog(id);
    console.log(`  [${new Date(Number(log.timestamp) * 1000).toLocaleString()}] Quality: ${log.qualityScore}/5 - "${log.note}"`);
  }

  const transferIds = await farm.getTransferIdsForBlock(1);
  console.log("\nMarket transfer history for Block A:");
  for (const id of transferIds) {
    const transfer = await farm.getMarketTransfer(id);
    console.log(`  [${new Date(Number(transfer.timestamp) * 1000).toLocaleString()}] ${transfer.quantity} ${transfer.unit} -> ${transfer.destination}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
