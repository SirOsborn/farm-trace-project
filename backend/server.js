require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');
const { initContract, getContract } = require('./services/contractService');
const { initDB, User }              = require('./models');
const bcrypt                        = require('bcrypt');
const apiRoutes                     = require('./routes/api');
const { router: authRoutes }        = require('./routes/auth');
const uploadRoutes                  = require('./routes/upload');

const app  = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth',   authRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api',        apiRoutes);

async function startServer() {
  try {
    // ── Database ─────────────────────────────────────────────────────────
    console.log("Initializing Database...");
    await initDB();

    // Seed default users if none exist
    const managerCount = await User.count({ where: { role: 'MANAGER' } });
    if (managerCount === 0) {
      console.log("Seeding default manager and worker accounts...");
      const mngUser = process.env.MANAGER_USERNAME || 'manager';
      const mngPass = process.env.MANAGER_PASSWORD || 'password123';
      const wrkUser = process.env.WORKER_USERNAME  || 'worker';
      const wrkPass = process.env.WORKER_PASSWORD  || 'password123';

      await User.create({ username: mngUser, passwordHash: await bcrypt.hash(mngPass, 10), role: 'MANAGER' });
      await User.create({ username: wrkUser, passwordHash: await bcrypt.hash(wrkPass, 10), role: 'WORKER' });
    }

    // ── Blockchain ───────────────────────────────────────────────────────
    // Contract was already deployed + seeded by scripts/deploy.js.
    // initContract() just connects to the already-running node.
    console.log("Connecting to deployed contract...");
    await initContract();

    const contract = await getContract();
    const address  = contract.target || (await contract.getAddress?.()) || "unknown";

    app.listen(PORT, '127.0.0.1', () => {
      console.log(`\n✅ TrokTrok Backend API:  http://127.0.0.1:${PORT}`);
      console.log(`   Contract address:       ${address}`);
      console.log(`   Frontend:               http://localhost:5173\n`);
    });
  } catch (err) {
    console.error("Failed to start backend:", err);
    process.exit(1);
  }
}

startServer();
