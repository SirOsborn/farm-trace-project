# FarmTrace — Digital Farm Logbook (Single Farm)

Digitalizes the daily walk-around notebook into an on-chain, tamper-proof
history — organized by **Block** (a plot, grove, or pen). Built for a mixed
farm with:

- 🥬 Vegetable plots
- 🍌 Banana grove
- 🐖 Pig pen
- 🦢 Goose pen
- 🐔 Chicken coop

This is **one contract, one farm**. Every plot/grove/pen is a "Block" inside
it, so you keep one unified history instead of juggling separate paper
notebooks per area.

---

## Project structure

```
farm-trace-project/
├── contracts/
│   └── FarmTrace.sol          <- the smart contract
├── scripts/
│   ├── deploy_and_demo.js     <- deploys + simulates a day of logging
│   └── prototype_server.js    <- local web prototype with demo workers
├── hardhat.config.js
├── package.json
└── README.md
```

---

## What it replaces

**Before:** worker walks the farm, writes quality notes on paper for each
plot/pen, notebook sits in a drawer, hard to search, easy to lose, easy to
dispute later.

**After:** workers submit a log entry per block - quality score (1-5) + free
text note - timestamped and permanently attached to that block's history.
Harvests/collections and the final market transfer are recorded the same way.

---

## Core concepts in the contract

| Concept | What it represents |
|---|---|
| `Block` | One physical area: a vegetable plot, the banana grove, the pig pen, etc. Has a `BlockType` (Vegetable / Banana / Pig / Goose / Chicken / Other). |
| `DailyLog` | One worker's daily note for one block: quality score (1-5) + free text. This is the digital version of the walk-around notebook. |
| `HarvestRecord` | One harvest or collection event for a block: quantity, unit (kg / bunches / eggs / heads), quality grade. |
| `owner` | The farm admin — registers/removes workers, creates/retires blocks. |
| `registeredWorkers` | Whitelist of wallet addresses allowed to submit logs and harvests. |

---

## Setup (using Hardhat — recommended)

1. Install Node.js (v18+) if you don't have it.
2. From inside this folder:
   ```bash
   npm install
   ```
3. Compile the contract:
   ```bash
   npx hardhat compile
   ```
4. Run the demo (deploys locally + simulates a day on the farm):
   ```bash
   npx hardhat run scripts/deploy_and_demo.js
   ```
   You'll see blocks created, daily logs added, and harvests recorded, then
   the script reads back the full log history for the vegetable block.

### Alternative: Remix (no install needed)

1. Go to https://remix.ethereum.org
2. Create a new file, paste in `contracts/FarmTrace.sol`.
3. Compile it (Solidity Compiler tab, version 0.8.20).
4. Deploy it (Deploy & Run Transactions tab) — pass a farm name string, e.g.
   `"My Family Farm"`, as the constructor argument.
5. Use the deployed contract's buttons to call `createBlock`,
   `registerWorker`, `addDailyLog`, `recordHarvest`, etc. directly from the UI.

---

## Day-to-day usage (once deployed)

**One-time setup (admin/owner only):**
1. `createBlock("Block A - Tomato Plot", 0)` → creates a Vegetable block
2. `createBlock("Banana Grove", 1)` → Banana
3. `createBlock("Pig Pen 1", 2)` → Pig
4. `createBlock("Goose Pen", 3)` → Goose
5. `createBlock("Chicken Coop", 4)` → Chicken
6. `registerWorker(0xWorkerWalletAddress)` for each worker doing the rounds

**Every day (worker):**
- `addDailyLog(blockId, qualityScore, "note about what you saw")`
- When something is harvested/collected: `recordHarvest(blockId, quantity, "kg", "A")`

**Anytime (anyone, read-only — no gas cost):**
- `getBlock(blockId)` — block details
- `getLogIdsForBlock(blockId)` then `getDailyLog(logId)` — full history for a block
- `getHarvestIdsForBlock(blockId)` then `getHarvestRecord(harvestId)` — harvest history

---

## Design notes / why it's built this way

- **Blocks separate concerns** — exactly matching your existing mental model
  (you already think in terms of "Block A," "the pig pen," etc.), so workers
  don't need to learn a new system, just a digital version of what they
  already do.
- **Retiring, not deleting, blocks** — if you stop using a plot, `retireBlock()`
  keeps its full history intact instead of erasing it.
- **Quality score (1-5) + free text** — fast enough for a worker to fill in
  while walking, but still searchable/sortable for trends over time (e.g.
  "Block A quality has been dropping for 2 weeks").
- **Access control** — only registered workers can write; only the owner can
  add/remove workers or create blocks. Read access is open to everyone (you
  could later use this to show buyers a public trace of where their food
  came from).

---

## Web UI (prototype)

`web/index.html` is a simple, self-contained web app. For this prototype it
talks to a local Node server that owns the demo blockchain accounts, so you do
not need MetaMask.

**What it has:**
- **Today's Log** — pick a block from a dropdown, give a 1–5 quality score
  and a note; or record a harvest/collection (quantity, unit, grade).
- **Manage Farm** — register worker wallet addresses, create new blocks.
- **Trace Origin** — type in a Block ID and see everything that's ever
  happened to it: creation date, every daily log, every harvest — its full
  on-chain origin story.
- A row of tiles at the top (the "field map") shows every block at a glance;
  clicking one jumps straight to its trace view.

**How to run it:**

1. Start the prototype server:
   ```bash
   npm run prototype
   ```
2. Open [http://127.0.0.1:3000](http://127.0.0.1:3000) in your browser.
3. Use the built-in demo workers to create blocks, log quality checks,
   record harvests, and record the final market transfer.

The server deploys the contract in memory, seeds five blocks, registers demo
workers, and preloads a small example history so the trace view works
immediately.

> This is a prototype: there's no database, the contract itself is the only
> source of truth, and every form submission is a real blockchain
> transaction (free/instant on the local Hardhat network, but on a real
> network it would cost gas). For real day-to-day use later, you'd deploy to
> a low-cost network (e.g. Polygon) and have workers use a mobile wallet or
> another auth layer.

---

## Natural next steps (not included yet, ask if you want these added)

- **Photo evidence**: store an IPFS hash alongside each log so a photo of
  the plot/pen is attached as proof.
- **Mobile-friendly front-end**: a simple web/app form so workers don't need
  to interact with raw contract calls.
- **Alerts**: off-chain script that watches for `qualityScore <= 2` events and
  sends a notification (e.g. via Telegram/SMS) to the farm manager.
- **QR-code per block**: generate a QR code per block that links to its public
  history, for visiting buyers or inspectors.
- **Escrow/payment**: if you start selling directly to buyers, add a payment
  function tied to harvest and market-transfer records.
