const hre = require("hardhat");

async function main() {
    console.log("Checking contract status...");
    
    // Get the contract
    const CarrotTards = await hre.ethers.getContractFactory("CarrotTards");
    const carrotTards = await CarrotTards.attach("0x5FbDB2315678afecb367f032d93F642f64180aa3");
    
    // Get all minting events
    const filter = carrotTards.filters.ReadingGenerated();
    const events = await carrotTards.queryFilter(filter);
    console.log("\nAll NFT minting events:", events.length);
    
    // Show details of all events
    console.log("\nAll NFT details:");
    events.forEach((event, index) => {
        console.log(`\nNFT #${index + 1}:`);
        console.log("Token ID:", event.args.tokenId.toString());
        console.log("Card 1:", event.args.card1);
        console.log("Card 2:", event.args.card2);
        console.log("Twist:", event.args.twist);
    });
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    }); 