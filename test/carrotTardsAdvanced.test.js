const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CarrotTards Advanced Tests", function () {
  let contract;
  let owner, user1, user2;

  beforeEach(async function () {
    const CarrotTards = await ethers.getContractFactory("CarrotTards");
    [owner, user1, user2] = await ethers.getSigners();
    contract = await CarrotTards.deploy();
    await contract.deployed();
  });

  describe("Randomness and Distribution", function () {
    it("should draw valid cards from the deck", async function () {
      const allCards = await Promise.all([0,1,2,3,4,5,6,7,8,9].map(i => contract.cards(i)));
      const [card1, card2] = await contract.connect(user1).drawCards();
      
      expect(allCards).to.include(card1, "First card should be from the deck");
      expect(allCards).to.include(card2, "Second card should be from the deck");
    });

    it("should never draw the same card twice in one reading", async function () {
      for (let i = 0; i < 10; i++) {
        const [card1, card2] = await contract.connect(user1).drawCards();
        expect(card1).to.not.equal(card2, "Should not draw same card twice");
      }
    });

    it("should draw different cards for different users", async function () {
      const [user1Card1, user1Card2] = await contract.connect(user1).drawCards();
      const [user2Card1, user2Card2] = await contract.connect(user2).drawCards();
      
      // At least one of the cards should be different
      expect(
        user1Card1 !== user2Card1 || 
        user1Card2 !== user2Card2
      ).to.be.true;
    });
  });

  describe("Contract State Management", function () {
    it("should correctly track token IDs across multiple mints", async function () {
      const selected = ["The FOMO Fool", "The Gas Fee Magician"];
      
      // Mint 3 NFTs and verify token IDs
      await contract.connect(user1).readFate(selected);
      expect(await contract.tokenId()).to.equal(1);
      
      await contract.connect(user2).readFate(selected);
      expect(await contract.tokenId()).to.equal(2);
      
      await contract.connect(user1).readFate(selected);
      expect(await contract.tokenId()).to.equal(3);
    });

    it("should maintain correct ownership records", async function () {
      const selected = ["The FOMO Fool", "The Gas Fee Magician"];
      
      // Mint and verify ownership
      await contract.connect(user1).readFate(selected);
      expect(await contract.ownerOf(1)).to.equal(user1.address);
      
      await contract.connect(user2).readFate(selected);
      expect(await contract.ownerOf(2)).to.equal(user2.address);
    });
  });

  describe("Event Emission", function () {
    it("should emit ReadingGenerated event with correct parameters", async function () {
      const selected = ["The FOMO Fool", "The Gas Fee Magician"];
      
      const tx = await contract.connect(user1).readFate(selected);
      const receipt = await tx.wait();
      const event = receipt.events.find(e => e.event === 'ReadingGenerated');
      
      expect(event.args.tokenId).to.equal(1);
      expect(event.args.card1).to.equal(selected[0]);
      expect(event.args.card2).to.equal(selected[1]);
      
      // Verify the twist is one of the valid twists
      const allTwists = await Promise.all([0,1,2,3,4,5,6,7].map(i => contract.twists(i)));
      expect(allTwists).to.include(event.args.twist);
    });

    it("should emit Transfer event when minting", async function () {
      const selected = ["The FOMO Fool", "The Gas Fee Magician"];
      
      await expect(contract.connect(user1).readFate(selected))
        .to.emit(contract, "Transfer")
        .withArgs(ethers.constants.AddressZero, user1.address, 1);
    });
  });

  describe("Card Selection Validation", function () {
    it("should accept valid card combinations", async function () {
      const validCards = ["The FOMO Fool", "The Gas Fee Magician"];
      await expect(contract.connect(user1).readFate(validCards))
        .to.emit(contract, "Transfer");
    });

    it("should handle repeated card selections", async function () {
      const repeatedCards = ["The FOMO Fool", "The FOMO Fool"];
      await expect(contract.connect(user1).readFate(repeatedCards))
        .to.emit(contract, "Transfer");
    });

    it("should handle non-existent card selections", async function () {
      const invalidCards = ["NonExistentCard1", "NonExistentCard2"];
      await expect(contract.connect(user1).readFate(invalidCards))
        .to.emit(contract, "Transfer");
    });
  });

  describe("Token URI", function () {
    it("should return correct template URI for minted tokens", async function () {
      const selected = ["The FOMO Fool", "The Gas Fee Magician"];
      await contract.connect(user1).readFate(selected);
      
      const uri = await contract.tokenURI(1);
      expect(uri).to.equal("http://localhost:3000/assets/placard-template.png");
    });

    it("should revert for non-existent token IDs", async function () {
      await expect(contract.tokenURI(999))
        .to.be.revertedWith("Token does not exist");
    });
  });
}); 