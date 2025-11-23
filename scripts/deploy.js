const hre = require("hardhat");

async function main() {
  console.log("Deploying CarrotTards contract...");

  // Deploy the contract
  const CarrotTards = await hre.ethers.getContractFactory("CarrotTards");
  const carrotTards = await CarrotTards.deploy();
  await carrotTards.waitForDeployment();

  const address = await carrotTards.getAddress();
  console.log("CarrotTards deployed to:", address);

  // Wait for a few blocks to ensure deployment is confirmed
  console.log("Waiting for deployment to be confirmed...");
  await carrotTards.deploymentTransaction().wait(5);

  // Verify contract on block explorer
  console.log("Verifying contract on block explorer...");
  try {
    await hre.run("verify:verify", {
      address: address,
      constructorArguments: [],
    });
    console.log("Contract verified successfully");
  } catch (error) {
    console.error("Error verifying contract:", error);
  }

  // Initialize contract state
  console.log("Initializing contract state...");
  try {
    // Set the placard template URI
    const templateURI = "ipfs://QmXsuze57aBAqox6knmKUzoi7ukXbg6RT4zvVexkiDYqH"; // Your actual IPFS CID
    await carrotTards.setPlacardTemplateURI(templateURI);
    console.log("Placard template URI set to:", templateURI);

    // Check contract state
    const [currentTokenId, totalCards, totalTwists, isPaused, currentTemplateURI] = await carrotTards.getContractState();
    console.log("\nContract State After Deployment:");
    console.log("- Current Token ID:", currentTokenId.toString());
    console.log("- Total Cards:", totalCards.toString());
    console.log("- Total Twists:", totalTwists.toString());
    console.log("- Is Paused:", isPaused);
    console.log("- Template URI:", currentTemplateURI);

    console.log("\nDeployment and initialization completed successfully!");
  } catch (error) {
    console.error("Error initializing contract:", error);
  }
}

main().catch((error) => {
    console.error(error);
  process.exitCode = 1;
  }); 