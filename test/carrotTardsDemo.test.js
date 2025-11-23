const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CarrotTards Demo", function () {
  let contract;
  let owner, user1, user2, user3;

  beforeEach(async function () {
    const CarrotTards = await ethers.getContractFactory("CarrotTards");
    [owner, user1, user2, user3] = await ethers.getSigners();
    contract = await CarrotTards.deploy();
    await contract.deployed();
  });

  it("should demonstrate multiple users drawing cards and getting readings", async function () {
    console.log("\n=== CarrotTards Fortune Reading Demo ===\n");

    // Get all possible cards and twists for reference
    const allCards = await Promise.all([0,1,2,3,4,5,6,7,8,9].map(i => contract.cards(i)));
    const allTwists = await Promise.all([0,1,2,3,4,5,6,7].map(i => contract.twists(i)));

    console.log("Available Cards:");
    allCards.forEach((card, index) => console.log(`${index + 1}. ${card}`));
    console.log("\nAvailable Twists:");
    allTwists.forEach((twist, index) => console.log(`${index + 1}. ${twist}`));
    console.log("\n=== User Readings ===\n");

    // User 1 draws cards
    const [user1Card1, user1Card2] = await contract.connect(user1).drawCards();
    console.log(`User 1 (${user1.address.slice(0, 6)}...${user1.address.slice(-4)}) draws:`);
    console.log(`Card 1: ${user1Card1}`);
    console.log(`Card 2: ${user1Card2}`);
    
    // User 1 gets reading
    const selected1 = [user1Card1, user1Card2];
    const tx1 = await contract.connect(user1).readFate(selected1);
    const receipt1 = await tx1.wait();
    const event1 = receipt1.events.find(e => e.event === 'ReadingGenerated');
    console.log("\n📜 User 1's Complete Reading:");
    console.log("----------------------------------------");
    console.log(`Your cards reveal: ${user1Card1} meets ${user1Card2}`);
    console.log(`Your fate: ${event1.args.twist}`);
    console.log(`NFT #${event1.args.tokenId} minted!\n`);

    // User 2 draws cards
    const [user2Card1, user2Card2] = await contract.connect(user2).drawCards();
    console.log(`User 2 (${user2.address.slice(0, 6)}...${user2.address.slice(-4)}) draws:`);
    console.log(`Card 1: ${user2Card1}`);
    console.log(`Card 2: ${user2Card2}`);
    
    // User 2 gets reading
    const selected2 = [user2Card1, user2Card2];
    const tx2 = await contract.connect(user2).readFate(selected2);
    const receipt2 = await tx2.wait();
    const event2 = receipt2.events.find(e => e.event === 'ReadingGenerated');
    console.log("\n📜 User 2's Complete Reading:");
    console.log("----------------------------------------");
    console.log(`Your cards reveal: ${user2Card1} meets ${user2Card2}`);
    console.log(`Your fate: ${event2.args.twist}`);
    console.log(`NFT #${event2.args.tokenId} minted!\n`);

    // User 3 draws cards
    const [user3Card1, user3Card2] = await contract.connect(user3).drawCards();
    console.log(`User 3 (${user3.address.slice(0, 6)}...${user3.address.slice(-4)}) draws:`);
    console.log(`Card 1: ${user3Card1}`);
    console.log(`Card 2: ${user3Card2}`);
    
    // User 3 gets reading
    const selected3 = [user3Card1, user3Card2];
    const tx3 = await contract.connect(user3).readFate(selected3);
    const receipt3 = await tx3.wait();
    const event3 = receipt3.events.find(e => e.event === 'ReadingGenerated');
    console.log("\n📜 User 3's Complete Reading:");
    console.log("----------------------------------------");
    console.log(`Your cards reveal: ${user3Card1} meets ${user3Card2}`);
    console.log(`Your fate: ${event3.args.twist}`);
    console.log(`NFT #${event3.args.tokenId} minted!\n`);

    // Verify NFT ownership
    console.log("=== NFT Ownership Verification ===");
    console.log(`NFT #1 owner: ${await contract.ownerOf(1)}`);
    console.log(`NFT #2 owner: ${await contract.ownerOf(2)}`);
    console.log(`NFT #3 owner: ${await contract.ownerOf(3)}`);
  });
}); 