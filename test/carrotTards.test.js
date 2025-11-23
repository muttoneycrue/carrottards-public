const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CarrotTards", function () {
  let contract;
  let owner, addr1, addr2;

  beforeEach(async function () {
    const CarrotTards = await ethers.getContractFactory("CarrotTards");
    [owner, addr1, addr2] = await ethers.getSigners();
    contract = await CarrotTards.deploy();
    await contract.deployed();
  });

  describe("Deployment", function () {
    it("should set the right owner", async function () {
      expect(await contract.owner()).to.equal(owner.address);
    });

    it("should have correct name and symbol", async function () {
      expect(await contract.name()).to.equal("CarrotTards");
      expect(await contract.symbol()).to.equal("CTRD");
    });

    it("should initialize with correct number of cards and twists", async function () {
      // Check cards array
      const cards = await Promise.all([0,1,2,3,4,5,6,7,8,9].map(i => contract.cards(i)));
      expect(cards.length).to.equal(10);
      expect(cards[0]).to.equal("The FOMO Fool");
      expect(cards[9]).to.equal("The Diamond Hand Star");

      // Check twists array
      const twists = await Promise.all([0,1,2,3,4,5,6,7].map(i => contract.twists(i)));
      expect(twists.length).to.equal(8);
      expect(twists[0]).to.include("jeet with three nipples");
    });

    it("should initialize with correct placard template URI", async function () {
      expect(await contract.placardTemplateURI()).to.equal("http://localhost:3000/assets/placard-template.png");
    });

    it("should initialize tokenId to 0", async function () {
      expect(await contract.tokenId()).to.equal(0);
    });
  });

  describe("Card Drawing", function () {
    it("should draw two different cards", async function () {
      const [card1, card2] = await contract.drawCards();
      expect(card1).to.not.equal(card2);
    });

    it("should draw valid cards from the deck", async function () {
      const [card1, card2] = await contract.drawCards();
      const cards = await Promise.all([0,1,2,3,4,5,6,7,8,9].map(i => contract.cards(i)));
      expect(cards).to.include(card1);
      expect(cards).to.include(card2);
    });

    it("should draw different cards for different users", async function () {
      const [card1, card2] = await contract.connect(addr1).drawCards();
      const [card3, card4] = await contract.connect(addr2).drawCards();
      expect(card1).to.not.equal(card3);
      expect(card2).to.not.equal(card4);
    });
  });

  describe("NFT Minting", function () {
    it("should mint an NFT and increment tokenId", async function () {
      const selected = ["The FOMO Fool", "The Gas Fee Magician"];
      await contract.connect(addr1).readFate(selected);
      expect(await contract.tokenId()).to.equal(1);
      expect(await contract.ownerOf(1)).to.equal(addr1.address);
    });

    it("should allow multiple users to mint NFTs", async function () {
      const selected = ["The FOMO Fool", "The Gas Fee Magician"];
      
      await contract.connect(addr1).readFate(selected);
      expect(await contract.tokenId()).to.equal(1);
      expect(await contract.ownerOf(1)).to.equal(addr1.address);

      await contract.connect(addr2).readFate(selected);
      expect(await contract.tokenId()).to.equal(2);
      expect(await contract.ownerOf(2)).to.equal(addr2.address);
    });

    it("should allow the same user to mint multiple NFTs", async function () {
      const selected = ["The FOMO Fool", "The Gas Fee Magician"];
      
      await contract.connect(addr1).readFate(selected);
      expect(await contract.tokenId()).to.equal(1);
      expect(await contract.ownerOf(1)).to.equal(addr1.address);

      await contract.connect(addr1).readFate(selected);
      expect(await contract.tokenId()).to.equal(2);
      expect(await contract.ownerOf(2)).to.equal(addr1.address);
    });
  });

  describe("Edge Cases", function () {
    it("should handle empty card selection", async function () {
      const selected = ["", ""];
      await expect(contract.connect(addr1).readFate(selected))
        .to.emit(contract, "Transfer")
        .withArgs(ethers.constants.AddressZero, addr1.address, 1);
    });

    it("should handle invalid card selection", async function () {
      const selected = ["Invalid Card 1", "Invalid Card 2"];
      await expect(contract.connect(addr1).readFate(selected))
        .to.emit(contract, "Transfer")
        .withArgs(ethers.constants.AddressZero, addr1.address, 1);
    });
  });
});
