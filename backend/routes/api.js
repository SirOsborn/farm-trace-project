const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const { authMiddleware } = require('./auth');

const {
  getContract,
  getAdmin,
  getWorkers,
  getWorkerByRole,
  serializeBlock,
  serializeLot,
  serializeLog,
  serializeHarvest,
  serializeTransfer,
  toNumber
} = require('../services/contractService');

router.get('/bootstrap', async (req, res) => {
  try {
    const contract = await getContract();
    const admin = await getAdmin();
    const workers = await getWorkers();

    const blockCount = toNumber(await contract.blockCount());
    const logCount = toNumber(await contract.logCount());
    const transferCount = toNumber(await contract.transferCount());
    const lotCount = toNumber(await contract.lotCount());

    const blocks = [];
    for (let i = 1; i <= blockCount; i++) {
      blocks.push(await serializeBlock(i));
    }

    const allLots = [];
    for (let i = 1; i <= blockCount; i++) {
      const lotIds = await contract.getLotIdsForBlock(i);
      for (const lotId of lotIds) {
        allLots.push(await serializeLot(lotId));
      }
    }

    res.json({
      farmName: await contract.farmName(),
      contractAddress: await contract.getAddress(),
      adminAddress: admin.address,
      workers: workers.map((w) => ({
        key: w.key,
        label: w.label,
        address: w.address,
      })),
      blocks,
      lots: allLots,
      counts: {
        blocks: blockCount,
        lots: lotCount,
        logs: logCount,
        transfers: transferCount,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/trace', async (req, res) => {
  try {
    const id = Number(req.query.lotId);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid lotId" });
    }

    const contract = await getContract();
    const lot = await serializeLot(id);
    const logIds = await contract.getLogIdsForLot(id);
    const harvestIds = await contract.getHarvestIdsForLot(id);
    const transferIds = await contract.getTransferIdsForLot(id);

    const logs = [];
    for (const item of logIds) logs.push(await serializeLog(item));

    const harvests = [];
    for (const item of harvestIds) harvests.push(await serializeHarvest(item));

    const transfers = [];
    for (const item of transferIds) transfers.push(await serializeTransfer(item));

    res.json({ lot, logs, harvests, transfers });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/create-block', async (req, res) => {
  try {
    const { name, blockType } = req.body;
    if (!name || typeof blockType !== "number") {
      return res.status(400).json({ error: "name and blockType are required" });
    }
    const contract = await getContract();
    const admin = await getAdmin();
    const tx = await contract.connect(admin).createBlock(name, blockType);
    await tx.wait();
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/create-lot', async (req, res) => {
  try {
    const { blockId, name } = req.body;
    if (!Number.isFinite(blockId) || !name) {
      return res.status(400).json({ error: "blockId and name are required" });
    }
    const contract = await getContract();
    const admin = await getAdmin();
    const tx = await contract.connect(admin).createLot(blockId, name);
    await tx.wait();
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/add-daily-log', authMiddleware, async (req, res) => {
  try {
    const inputTuple = req.body;
    const contract = await getContract();
    
    // For prototype, we map the authenticated user to a seeded worker signer
    const workerSigner = (await getWorkers())[0].signer;
    
    const tx = await contract.connect(workerSigner).addDailyLog(inputTuple);
    await tx.wait();
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/record-harvest', authMiddleware, async (req, res) => {
  try {
    const { blockId, lotId, qty, unit, grade } = req.body;
    const contract = await getContract();
    const workerSigner = (await getWorkers())[0].signer;
    
    const tx = await contract.connect(workerSigner).recordHarvest(blockId, lotId, qty, unit, grade);
    await tx.wait();
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/record-transfer', authMiddleware, async (req, res) => {
  try {
    const { blockId, lotId, qty, unit, dest, note } = req.body;
    const contract = await getContract();
    const workerSigner = (await getWorkers())[0].signer;
    
    const tx = await contract.connect(workerSigner).recordMarketTransfer(blockId, lotId, qty, unit, dest, note);
    await tx.wait();
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/chain-info', async (req, res) => {
  try {
    const contract = await getContract();
    const contractAddress = contract ? (contract.target || await contract.getAddress()) : null;
    res.json({
      chainId: 31337,
      networkName: 'Hardhat Localhost',
      rpcUrl: 'http://127.0.0.1:8545',
      contractAddress,
      currency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/abi', (req, res) => {
  const abiPath = path.join(__dirname, '../../artifacts/contracts/FarmTrace.sol/FarmTrace.json');
  if (fs.existsSync(abiPath)) {
    const artifact = JSON.parse(fs.readFileSync(abiPath, "utf8"));
    return res.json(artifact.abi);
  }
  res.status(404).json({ error: "ABI not found" });
});

module.exports = router;
