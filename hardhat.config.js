require("@nomicfoundation/hardhat-toolbox");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      viaIR: true,
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    // In-process network used by hardhat test / hardhat run (no RPC server)
    hardhat: {
      chainId: 31337,
    },

    // External node started by `hardhat node` — exposes RPC on 8545
    // Used by scripts/deploy.js and MetaMask
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 31337,
    },

    // Uncomment to deploy to Sepolia testnet:
    // sepolia: {
    //   url: "https://sepolia.infura.io/v3/YOUR_INFURA_KEY",
    //   accounts: ["YOUR_PRIVATE_KEY"],
    // },
  },
};
