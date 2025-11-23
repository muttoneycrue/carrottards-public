const hre = require("hardhat");

async function main() {
  console.log("Deploying CarrotTards to MegaEth testnet...");

  const CarrotTards = await hre.ethers.getContractFactory("CarrotTards");
  const carrotTards = await CarrotTards.deploy();

  await carrotTards.waitForDeployment();

  const address = await carrotTards.getAddress();
  console.log(`CarrotTards deployed to: ${address}`);

  // Wait for a few blocks to ensure deployment is confirmed
  console.log("Waiting for deployment confirmation...");
  await hre.network.provider.send("evm_mine"); // Mine a block
  await hre.network.provider.send("evm_mine"); // Mine another block

  // Verify the contract
  console.log("Verifying contract...");
  try {
    await hre.run("verify:verify", {
      address: address,
      constructorArguments: [],
    });
    console.log("Contract verified successfully");
  } catch (error) {
    console.error("Error verifying contract:", error);
  }

  console.log("Deployment complete!");
  console.log("Contract address:", address);
  console.log("Please update the contract address in frontend/js/contract.js");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  }); 