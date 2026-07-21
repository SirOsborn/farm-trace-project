// backend/start.js
// Orchestrates the full TrokTrok backend startup:
//   1. Spawns `hardhat node` (persistent JSON-RPC on port 8545 for MetaMask)
//   2. Runs `scripts/deploy.js --network localhost` (deploy + seed)
//   3. Starts the Express API server (port 3000)

const { spawn, execSync } = require("child_process");
const net  = require("net");
const path = require("path");

const ROOT = path.join(__dirname, "..");

// ── Helpers ─────────────────────────────────────────────────────────────────

function waitForPort(port, host = "127.0.0.1", timeoutMs = 30000) {
  return new Promise((resolve, reject) => {
    const deadline = Date.now() + timeoutMs;

    function attempt() {
      const socket = new net.Socket();
      socket.setTimeout(500);

      socket.once("connect", () => {
        socket.destroy();
        resolve();
      });
      socket.once("timeout", () => {
        socket.destroy();
        retry();
      });
      socket.once("error", () => {
        socket.destroy();
        retry();
      });

      socket.connect(port, host);
    }

    function retry() {
      if (Date.now() >= deadline) {
        reject(new Error(`Timed out waiting for port ${port} after ${timeoutMs}ms`));
      } else {
        setTimeout(attempt, 400);
      }
    }

    attempt();
  });
}

// ── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log("\n🌿 TrokTrok — Farm Blockchain Backend\n");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  // ── Step 1: Start Hardhat node ───────────────────────────────────────────
  console.log("\n⛓️  [1/3] Starting Hardhat node (port 8545)...");
  console.log("       MetaMask can connect to: http://127.0.0.1:8545  (Chain ID: 31337)");

  const nodeProc = spawn(
    "npx",
    ["hardhat", "node", "--hostname", "127.0.0.1", "--port", "8545"],
    {
      cwd:   ROOT,
      shell: true,
      stdio: ["ignore", "pipe", "pipe"],
    }
  );

  // Print only the startup banner from hardhat node, suppress repetitive block logs
  let nodeStarted = false;
  nodeProc.stdout.on("data", (data) => {
    const text = data.toString();
    if (!nodeStarted) {
      // Print accounts list so user can import them into MetaMask
      process.stdout.write(text);
      if (text.includes("Listening on")) nodeStarted = true;
    }
  });
  nodeProc.stderr.on("data", () => {}); // suppress noise

  nodeProc.on("exit", (code) => {
    if (code !== null && code !== 0) {
      console.error(`\n❌ Hardhat node exited with code ${code}`);
      process.exit(1);
    }
  });

  // Wait until the RPC port is open
  await waitForPort(8545);
  // Small buffer to let hardhat finish its setup
  await new Promise((r) => setTimeout(r, 800));
  console.log("   ✅ Hardhat node is ready!\n");

  // ── Step 2: Deploy contract ──────────────────────────────────────────────
  console.log("📄 [2/3] Deploying FarmTrace contract & seeding data...");
  try {
    execSync(
      "npx hardhat run scripts/deploy.js --network localhost",
      { cwd: ROOT, stdio: "inherit", shell: true }
    );
  } catch (err) {
    console.error("\n❌ Deploy failed:", err.message);
    nodeProc.kill();
    process.exit(1);
  }
  console.log("   ✅ Contract deployed and data seeded!\n");

  // ── Step 3: Start Express API ────────────────────────────────────────────
  console.log("🌐 [3/3] Starting Express API server (port 3000)...\n");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  // Load the server — it will call initContract() which reads deployed.json
  require("./server.js");

  // ── Cleanup on exit ──────────────────────────────────────────────────────
  const cleanup = () => {
    console.log("\n🛑 Shutting down...");
    nodeProc.kill("SIGTERM");
    setTimeout(() => process.exit(0), 500);
  };

  process.on("SIGINT",  cleanup);
  process.on("SIGTERM", cleanup);
}

main().catch((err) => {
  console.error("\n❌ Startup failed:", err.message || err);
  process.exit(1);
});
