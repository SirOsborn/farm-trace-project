# TrokTrok — Digital Farm Logbook

Digitalizes the daily walk-around notebook into an on-chain, tamper-proof history — organized by **Block** (a broad physical area) and **Lot** (a specific, traceable crop cycle). Built for a mixed farm with:

- 🥬 Vegetable plots
- 🍌 Banana grove
- 🐖 Pig pen
- 🦢 Goose pen
- 🐔 Chicken coop

This is **one contract, one farm**. Every plot/grove/pen is a "Block" inside it, and each planting cycle is a "Lot", so you keep one unified history instead of juggling separate paper notebooks.

---

## Project Structure

TrokTrok has been refactored into a full-stack application with a clear separation of concerns:

```
farm-trace-project/
├── contracts/
│   └── FarmTrace.sol          <- The smart contract
├── backend/
│   ├── server.js              <- Express server (bootstraps and seeds the blockchain)
│   ├── routes/
│   │   └── api.js             <- REST API endpoints
│   └── services/
│       └── contractService.js <- Ethers.js integration with the blockchain
├── frontend/
│   ├── index.html             <- Minimal entry shell
│   ├── package.json           <- Frontend dependencies (Vite)
│   └── src/
│       ├── main.js            <- Frontend entry point and state management
│       ├── api.js             <- Backend API wrappers
│       ├── ui.js              <- UI/DOM helpers
│       ├── views/             <- Separated view components
│       └── styles/            <- Modular CSS styling
├── hardhat.config.js          <- Hardhat configuration
├── package.json               <- Root package (manages hardhat/backend dependencies)
└── README.md
```

---

## How to Run It Locally

Since the frontend and backend are decoupled, you need to run them in two separate terminal windows.

### 1. Start the Backend API & Blockchain
In the first terminal at the project root:
```bash
npm install
npm run backend
```
*(This starts the local hardhat network, deploys the contract, seeds some initial blocks/lots, and hosts the Express API on port 3000)*

### 2. Start the Frontend
In a second terminal:
```bash
cd frontend
npm install
npm run dev
```
*(This starts the Vite dev server on port 5173 with hot-module replacement)*

Open **http://localhost:5173** in your browser to view the application!

---

## Core Features

- **Full Khmer Translation**: The entire interface is natively bilingual (English and Khmer).
- **Premium Dark Mode**: Beautifully styled toggle for dark mode aesthetics.
- **Traceability Ledger**: Type in a Block ID and Lot ID to see everything that's ever happened to it — its full immutable on-chain origin story, from planting to market transfer.
- **Natural Input Application**: Track fertilizer/pesticide usage.
- **Weather & Observation**: Record daily observations, weather, soil moisture, and pest presence.

---

## Smart Contract Architecture

| Concept | What it represents |
|---|---|
| `Block` | One physical area: a vegetable plot, the banana grove, the pig pen, etc. Has a `BlockType`. |
| `Lot` | A traceable sub-unit within a block representing a specific harvest cycle. |
| `DailyLog` | One worker's daily note for a lot: quality score (1-5), activities, inputs, and observations. |
| `HarvestRecord` | One harvest event for a lot: quantity, unit, quality grade. |
| `MarketTransfer`| Record of shipping a lot's produce to market. |
| `owner` | The farm admin — registers/removes workers, creates blocks and lots. |

> This is a prototype: the contract itself is the only source of truth, and every form submission is a real blockchain transaction (free/instant on the local Hardhat network, but on a real network it would cost gas). For real day-to-day use later, you'd deploy to a low-cost network (e.g. Polygon) and have workers use a mobile wallet or another auth layer.
