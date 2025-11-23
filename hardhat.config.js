require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.20",
  networks: {
    hardhat: {
      chainId: 31337
    },
    megaTestnet: {
      url: "https://carrot.megaeth.com/rpc",
      chainId: 6342,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : []
    },
    megaeth: {
      url: "https://carrot.megaeth.com/rpc",
      chainId: 6342,
      accounts: [process.env.PRIVATE_KEY],
      timeout: 60000,
      gasPrice: "auto",
      gas: "auto"
    }
  },
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY
  }
};
