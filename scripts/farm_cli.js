// scripts/farm_cli.js
//
// Interactive terminal tool for FarmTrace. No preloaded data — you type
// everything in as you go, just like the paper notebook, except it's a menu.
//
// Run with:
//   npx hardhat run scripts/farm_cli.js --network localhost
//
// NOTE: for this to keep state between commands and let you use multiple
// "worker" accounts realistically, first start a persistent local node in
// one terminal:
//   npx hardhat node
// then in a second terminal run this script against it:
//   npx hardhat run scripts/farm_cli.js --network localhost

const hre = require("hardhat");
const readline = require("readline");

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

function ask(question) {
  return new Promise((resolve) => rl.question(question, (answer) => resolve(answer.trim())));
}

const BLOCK_TYPES = ["Vegetable", "Banana", "Pig", "Goose", "Chicken", "Other"];

async function pickSigner(signers, label) {
  console.log(`\nAvailable accounts (${label}):`);
  signers.forEach((s, i) => console.log(`  [${i}] ${s.address}`));
  const idx = await ask(`Pick account index for ${label}: `);
  return signers[parseInt(idx, 10)];
}

async function main() {
  const signers = await hre.ethers.getSigners();

  console.log("=== FarmTrace CLI ===");
  console.log("1) Deploy a new FarmTrace contract");
  console.log("2) Connect to an existing FarmTrace contract address");
  const startChoice = await ask("Choose 1 or 2: ");

  let farm;
  let admin;

  if (startChoice === "1") {
    admin = await pickSigner(signers, "farm admin (deployer)");
    const farmName = await ask("Farm name: ");
    const FarmTrace = await hre.ethers.getContractFactory("FarmTrace", admin);
    farm = await FarmTrace.deploy(farmName);
    await farm.waitForDeployment();
    console.log(`\nDeployed "${farmName}" at: ${await farm.getAddress()}`);
  } else {
    const address = await ask("Existing contract address: ");
    admin = signers[0];
    farm = await hre.ethers.getContractAt("FarmTrace", address);
    console.log(`\nConnected to contract at: ${address}`);
  }

  let running = true;
  while (running) {
    console.log(`
--- MENU ---
1) Register a worker
2) Create a block
3) Add a daily log
4) Record a harvest
5) View block info
6) View daily log history for a block
7) View harvest history for a block
8) Exit
`);
    const choice = await ask("Choose an option: ");

    try {
      switch (choice) {
        case "1": {
          const worker = await pickSigner(signers, "worker to register");
          const farmAsAdmin = farm.connect(admin);
          const tx = await farmAsAdmin.registerWorker(worker.address);
          await tx.wait();
          console.log(`Registered worker: ${worker.address}`);
          break;
        }

        case "2": {
          const name = await ask("Block name (e.g. 'Block A - Tomato Plot'): ");
          console.log("Block types: " + BLOCK_TYPES.map((t, i) => `${i}=${t}`).join(", "));
          const typeIdx = await ask("Block type index: ");
          const farmAsAdmin = farm.connect(admin);
          const tx = await farmAsAdmin.createBlock(name, parseInt(typeIdx, 10));
          await tx.wait();
          const blockCount = await farm.blockCount();
          console.log(`Created block #${blockCount} - "${name}" (${BLOCK_TYPES[typeIdx]})`);
          break;
        }

        case "3": {
          const worker = await pickSigner(signers, "worker submitting this log");
          const blockId = await ask("Block ID: ");
          const score = await ask("Quality score (1-5): ");
          const note = await ask("Note: ");
          const farmAsWorker = farm.connect(worker);
          const tx = await farmAsWorker.addDailyLog(parseInt(blockId, 10), parseInt(score, 10), note);
          await tx.wait();
          console.log("Daily log saved.");
          break;
        }

        case "4": {
          const worker = await pickSigner(signers, "worker recording this harvest");
          const blockId = await ask("Block ID: ");
          const quantity = await ask("Quantity: ");
          const unit = await ask("Unit (kg / bunches / eggs / heads / etc.): ");
          const grade = await ask("Quality grade (e.g. A, B, Reject): ");
          const farmAsWorker = farm.connect(worker);
          const tx = await farmAsWorker.recordHarvest(parseInt(blockId, 10), parseInt(quantity, 10), unit, grade);
          await tx.wait();
          console.log("Harvest recorded.");
          break;
        }

        case "5": {
          const blockId = await ask("Block ID: ");
          const b = await farm.getBlock(parseInt(blockId, 10));
          console.log(`\nBlock #${b.id}: "${b.name}"`);
          console.log(`  Type: ${BLOCK_TYPES[b.blockType]}`);
          console.log(`  Active: ${b.active}`);
          console.log(`  Created: ${new Date(Number(b.createdAt) * 1000).toLocaleString()}`);
          break;
        }

        case "6": {
          const blockId = await ask("Block ID: ");
          const logIds = await farm.getLogIdsForBlock(parseInt(blockId, 10));
          if (logIds.length === 0) {
            console.log("No logs yet for this block.");
            break;
          }
          console.log(`\nDaily log history for Block ${blockId}:`);
          for (const id of logIds) {
            const log = await farm.getDailyLog(id);
            const date = new Date(Number(log.timestamp) * 1000).toLocaleString();
            console.log(`  [${date}] Worker: ${log.worker} | Quality: ${log.qualityScore}/5 | "${log.note}"`);
          }
          break;
        }

        case "7": {
          const blockId = await ask("Block ID: ");
          const harvestIds = await farm.getHarvestIdsForBlock(parseInt(blockId, 10));
          if (harvestIds.length === 0) {
            console.log("No harvests yet for this block.");
            break;
          }
          console.log(`\nHarvest history for Block ${blockId}:`);
          for (const id of harvestIds) {
            const h = await farm.getHarvestRecord(id);
            const date = new Date(Number(h.timestamp) * 1000).toLocaleString();
            console.log(`  [${date}] Worker: ${h.worker} | ${h.quantity} ${h.unit} | Grade: ${h.qualityGrade}`);
          }
          break;
        }

        case "8":
          running = false;
          break;

        default:
          console.log("Invalid option.");
      }
    } catch (err) {
      console.log("Error: " + (err.reason || err.message || err));
    }
  }

  console.log("\nGoodbye.");
  rl.close();
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
