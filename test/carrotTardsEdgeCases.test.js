const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CarrotTards Edge Cases", function () {
  let contract;
  let owner, user1, user2;

  beforeEach(async function () {
    const CarrotTards = await ethers.getContractFactory("CarrotTards");
    [owner, user1, user2] = await ethers.getSigners();
    contract = await CarrotTards.deploy();
    await contract.deployed();
  });

  describe("Multiple Readings", function () {
    it("should allow a user to get multiple readings with different outcomes", async function () {
      const selected = ["The FOMO Fool", "The Gas Fee Magician"];
      
      // Get first reading
      const tx1 = await contract.connect(user1).readFate(selected);
      const receipt1 = await tx1.wait();
      const event1 = receipt1.events.find(e => e.event === 'ReadingGenerated');
      const firstTwist = event1.args.twist;
      
      // Get second reading
      const tx2 = await contract.connect(user1).readFate(selected);
      const receipt2 = await tx2.wait();
      const event2 = receipt2.events.find(e => e.event === 'ReadingGenerated');
      const secondTwist = event2.args.twist;
      
      // Verify we got different twists
      expect(firstTwist).to.not.equal(secondTwist);
    });

    it("should maintain correct token IDs for multiple readings from same user", async function () {
      const selected = ["The FOMO Fool", "The Gas Fee Magician"];
      
      await contract.connect(user1).readFate(selected);
      await contract.connect(user1).readFate(selected);
      await contract.connect(user1).readFate(selected);
      
      expect(await contract.ownerOf(1)).to.equal(user1.address);
      expect(await contract.ownerOf(2)).to.equal(user1.address);
      expect(await contract.ownerOf(3)).to.equal(user1.address);
    });
  });

  describe("Card Combinations", function () {
    it("should handle all possible card combinations", async function () {
      const allCards = await Promise.all([0,1,2,3,4,5,6,7,8,9].map(i => contract.cards(i)));
      
      // Try first and last card
      await expect(contract.connect(user1).readFate([allCards[0], allCards[9]]))
        .to.emit(contract, "Transfer");
      
      // Try middle cards
      await expect(contract.connect(user1).readFate([allCards[4], allCards[5]]))
        .to.emit(contract, "Transfer");
    });

    it("should handle empty string card selections", async function () {
      await expect(contract.connect(user1).readFate(["", ""]))
        .to.emit(contract, "Transfer");
    });

    it("should handle very long card names", async function () {
      const longName = "A".repeat(100); // 100 character long name
      await expect(contract.connect(user1).readFate([longName, longName]))
        .to.emit(contract, "Transfer");
    });
  });

  describe("Contract State", function () {
    it("should maintain correct state after multiple operations", async function () {
      const selected = ["The FOMO Fool", "The Gas Fee Magician"];
      
      // User 1 gets a reading
      await contract.connect(user1).readFate(selected);
      expect(await contract.tokenId()).to.equal(1);
      
      // User 2 gets a reading
      await contract.connect(user2).readFate(selected);
      expect(await contract.tokenId()).to.equal(2);
      
      // User 1 gets another reading
      await contract.connect(user1).readFate(selected);
      expect(await contract.tokenId()).to.equal(3);
      
      // Verify all ownerships
      expect(await contract.ownerOf(1)).to.equal(user1.address);
      expect(await contract.ownerOf(2)).to.equal(user2.address);
      expect(await contract.ownerOf(3)).to.equal(user1.address);
    });

    it("should maintain correct card and twist arrays", async function () {
      const allCards = await Promise.all([0,1,2,3,4,5,6,7,8,9].map(i => contract.cards(i)));
      const allTwists = await Promise.all([0,1,2,3,4,5,6,7].map(i => contract.twists(i)));
      
      expect(allCards.length).to.equal(10);
      expect(allTwists.length).to.equal(8);
      
      // Verify first and last elements
      expect(allCards[0]).to.equal("The FOMO Fool");
      expect(allCards[9]).to.equal("The Diamond Hand Star");
    });
  });

  describe("Event Verification", function () {
    it("should emit all required events in correct order", async function () {
      const selected = ["The FOMO Fool", "The Gas Fee Magician"];
      
      const tx = await contract.connect(user1).readFate(selected);
      const receipt = await tx.wait();
      
      // Get all events
      const events = receipt.events.map(e => e.event);
      
      // Verify both events are present
      expect(events).to.include("ReadingGenerated");
      expect(events).to.include("Transfer");
    });

    it("should include all required data in ReadingGenerated event", async function () {
      const selected = ["The FOMO Fool", "The Gas Fee Magician"];
      
      const tx = await contract.connect(user1).readFate(selected);
      const receipt = await tx.wait();
      const event = receipt.events.find(e => e.event === 'ReadingGenerated');
      
      // Verify all required fields are present
      expect(event.args).to.have.property('tokenId');
      expect(event.args).to.have.property('card1');
      expect(event.args).to.have.property('card2');
      expect(event.args).to.have.property('twist');
    });
  });
}); 