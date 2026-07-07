const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");
const hre = require("hardhat");

const PORT = 3000;
const ROOT = path.resolve(__dirname, "..");
const WEB_DIR = path.join(ROOT, "web");
const BLOCK_TYPES = ["Vegetable", "Fruit", "Other"];

let admin;
let contract;
let workers = [];

function json(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
  });
  res.end(JSON.stringify(payload, null, 2));
}

function text(res, statusCode, body, contentType = "text/plain; charset=utf-8") {
  res.writeHead(statusCode, { "Content-Type": contentType });
  res.end(body);
}

function serveFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const map = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".json": "application/json; charset=utf-8",
  };
  try {
    const data = fs.readFileSync(filePath);
    text(res, 200, data, map[ext] || "application/octet-stream");
  } catch (error) {
    text(res, 404, "Not found");
  }
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (chunks.length === 0) return {};
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

function toNumber(value) {
  return Number(value.toString());
}

async function serializeBlock(id) {
  const block = await contract.getBlock(id);
  const filter = contract.filters.BlockCreated(id);
  const events = await contract.queryFilter(filter);
  const txHash = events.length > 0 ? events[0].transactionHash : null;
  return {
    id: toNumber(block.id),
    name: block.name,
    blockType: toNumber(block.blockType),
    active: block.active,
    createdAt: toNumber(block.createdAt),
    txHash,
  };
}

async function serializeLog(id) {
  const log = await contract.getDailyLog(id);
  const filter = contract.filters.DailyLogAdded(id);
  const events = await contract.queryFilter(filter);
  const txHash = events.length > 0 ? events[0].transactionHash : null;
  return {
    id: toNumber(log.id),
    blockId: toNumber(log.blockId),
    worker: log.worker,
    timestamp: toNumber(log.timestamp),
    qualityScore: toNumber(log.qualityScore),
    note: log.note,
    txHash,
  };
}

async function serializeHarvest(id) {
  const harvest = await contract.getHarvestRecord(id);
  const filter = contract.filters.HarvestRecorded(id);
  const events = await contract.queryFilter(filter);
  const txHash = events.length > 0 ? events[0].transactionHash : null;
  return {
    id: toNumber(harvest.id),
    blockId: toNumber(harvest.blockId),
    worker: harvest.worker,
    timestamp: toNumber(harvest.timestamp),
    quantity: toNumber(harvest.quantity),
    unit: harvest.unit,
    qualityGrade: harvest.qualityGrade,
    txHash,
  };
}

async function serializeTransfer(id) {
  const transfer = await contract.getMarketTransfer(id);
  const filter = contract.filters.MarketTransferRecorded(id);
  const events = await contract.queryFilter(filter);
  const txHash = events.length > 0 ? events[0].transactionHash : null;
  return {
    id: toNumber(transfer.id),
    blockId: toNumber(transfer.blockId),
    worker: transfer.worker,
    timestamp: toNumber(transfer.timestamp),
    quantity: toNumber(transfer.quantity),
    unit: transfer.unit,
    destination: transfer.destination,
    note: transfer.note,
    txHash,
  };
}

async function getWorkerByRole(role) {
  const match = workers.find((worker) => worker.key === role);
  if (!match) {
    throw new Error(`Unknown worker role: ${role}`);
  }
  return match;
}

async function bootstrapState() {
  const blockCount = toNumber(await contract.blockCount());
  const logCount = toNumber(await contract.logCount());
  const transferCount = toNumber(await contract.transferCount());

  const blocks = [];
  for (let id = 1; id <= blockCount; id += 1) {
    blocks.push(await serializeBlock(id));
  }

  return {
    farmName: await contract.farmName(),
    contractAddress: await contract.getAddress(),
    adminAddress: admin.address,
    workers: workers.map((worker) => ({
      key: worker.key,
      label: worker.label,
      address: worker.address,
    })),
    blocks,
    counts: {
      blocks: blockCount,
      logs: logCount,
      transfers: transferCount,
    },
  };
}

async function traceState(blockId) {
  const id = Number(blockId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Invalid blockId");
  }

  const block = await serializeBlock(id);
  const logIds = await contract.getLogIdsForBlock(id);
  const harvestIds = await contract.getHarvestIdsForBlock(id);
  const transferIds = await contract.getTransferIdsForBlock(id);

  const logs = [];
  for (const item of logIds) logs.push(await serializeLog(item));

  const harvests = [];
  for (const item of harvestIds) harvests.push(await serializeHarvest(item));

  const transfers = [];
  for (const item of transferIds) transfers.push(await serializeTransfer(item));

  return { block, logs, harvests, transfers };
}

async function seedContract() {
  const signers = await hre.ethers.getSigners();
  admin = signers[0];
  workers = [
    { key: "worker-1", label: "Worker 1", signer: signers[1] },
    { key: "worker-2", label: "Worker 2", signer: signers[2] },
    { key: "worker-3", label: "Worker 3", signer: signers[3] },
  ].map((worker) => ({
    key: worker.key,
    label: worker.label,
    signer: worker.signer,
    address: worker.signer.address,
  }));

  const FarmTrace = await hre.ethers.getContractFactory("FarmTrace", admin);
  contract = await FarmTrace.deploy("My Family Farm");
  await contract.waitForDeployment();

  for (const worker of workers) {
    await (await contract.registerWorker(worker.address)).wait();
  }

  const blocks = [
    ["Block A - Tomato and Leafy Greens", 0],
    ["Apple Orchard", 1],
    ["Strawberry Field", 1],
  ];

  for (const [name, blockType] of blocks) {
    await (await contract.createBlock(name, blockType)).wait();
  }

  const worker1 = workers[0].signer;
  const worker2 = workers[1].signer;

  await (await contract.connect(worker1).addDailyLog(1, 4, "Tomatoes look healthy, slight yellowing on edge plants.")).wait();
  await (await contract.connect(worker1).addDailyLog(2, 5, "Apple trees in good condition, no pest signs.")).wait();
  await (await contract.connect(worker2).addDailyLog(3, 4, "Strawberries are ripening fast.")).wait();
  await (await contract.connect(worker1).recordHarvest(1, 25, "kg", "A")).wait();
  await (await contract.connect(worker1).recordHarvest(2, 50, "boxes", "A")).wait();
  await (await contract.connect(worker2).recordHarvest(3, 100, "punnets", "A")).wait();
  await (await contract.connect(worker1).recordMarketTransfer(1, 25, "kg", "Central Market", "Packed and dispatched to market")).wait();
  await (await contract.connect(worker1).recordMarketTransfer(2, 50, "boxes", "Central Market", "Loaded onto morning truck")).wait();
}

async function handleApi(req, res, url) {
  if (req.method === "GET" && url.pathname === "/api/bootstrap") {
    return json(res, 200, await bootstrapState());
  }

  if (req.method === "GET" && url.pathname === "/api/trace") {
    return json(res, 200, await traceState(url.searchParams.get("blockId")));
  }

  if (req.method === "POST" && url.pathname === "/api/create-block") {
    const body = await readBody(req);
    if (!body.name || typeof body.blockType !== "number") {
      return json(res, 400, { error: "name and blockType are required" });
    }
    await (await contract.connect(admin).createBlock(body.name, body.blockType)).wait();
    return json(res, 200, { ok: true });
  }

  if (req.method === "POST" && url.pathname === "/api/register-worker") {
    const body = await readBody(req);
    if (!body.address) {
      return json(res, 400, { error: "address is required" });
    }
    await (await contract.connect(admin).registerWorker(body.address)).wait();
    return json(res, 200, { ok: true });
  }

  if (req.method === "POST" && url.pathname === "/api/add-daily-log") {
    const body = await readBody(req);
    if (!body.workerRole || !Number.isFinite(body.blockId) || !Number.isFinite(body.qualityScore)) {
      return json(res, 400, { error: "workerRole, blockId, and qualityScore are required" });
    }
    const worker = await getWorkerByRole(body.workerRole);
    await (await contract.connect(worker.signer).addDailyLog(body.blockId, body.qualityScore, body.note || "")).wait();
    return json(res, 200, { ok: true });
  }

  if (req.method === "POST" && url.pathname === "/api/record-harvest") {
    const body = await readBody(req);
    if (!body.workerRole || !Number.isFinite(body.blockId) || !Number.isFinite(body.quantity)) {
      return json(res, 400, { error: "workerRole, blockId, and quantity are required" });
    }
    const worker = await getWorkerByRole(body.workerRole);
    await (await contract.connect(worker.signer).recordHarvest(
      body.blockId,
      body.quantity,
      body.unit || "",
      body.qualityGrade || ""
    )).wait();
    return json(res, 200, { ok: true });
  }

  if (req.method === "POST" && url.pathname === "/api/record-market-transfer") {
    const body = await readBody(req);
    if (!body.workerRole || !Number.isFinite(body.blockId) || !Number.isFinite(body.quantity) || !body.destination) {
      return json(res, 400, { error: "workerRole, blockId, quantity, and destination are required" });
    }
    const worker = await getWorkerByRole(body.workerRole);
    await (await contract.connect(worker.signer).recordMarketTransfer(
      body.blockId,
      body.quantity,
      body.unit || "",
      body.destination,
      body.note || ""
    )).wait();
    return json(res, 200, { ok: true });
  }

  if (req.method === "GET" && url.pathname === "/api/abi") {
    const abiPath = path.join(ROOT, "artifacts", "contracts", "FarmTrace.sol", "FarmTrace.json");
    if (fs.existsSync(abiPath)) {
      const artifact = JSON.parse(fs.readFileSync(abiPath, "utf8"));
      return json(res, 200, artifact.abi);
    }
    return json(res, 404, { error: "ABI not found" });
  }

  return false;
}

async function main() {
  await seedContract();

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, `http://${req.headers.host}`);

      if (url.pathname.startsWith("/api/")) {
        const handled = await handleApi(req, res, url);
        if (handled !== false) return;
      }

      if (url.pathname === "/" || url.pathname === "/index.html") {
        return serveFile(res, path.join(WEB_DIR, "index.html"));
      }

      const filePath = path.join(WEB_DIR, url.pathname.replace(/^\/+/, ""));
      if (filePath.startsWith(WEB_DIR) && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        return serveFile(res, filePath);
      }

      return text(res, 404, "Not found");
    } catch (error) {
      return json(res, 500, { error: error.message || String(error) });
    }
  });

  server.listen(PORT, "127.0.0.1", () => {
    console.log(`FarmTrace prototype running at http://127.0.0.1:${PORT}`);
    console.log(`Contract deployed at ${contract.target || "unknown"}`);
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
