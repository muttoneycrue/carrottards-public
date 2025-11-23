// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract CarrotTards is ERC721, ERC721Enumerable, Ownable, Pausable, ReentrancyGuard {
    string[] public cards = [
        "The FOMO Fool",
        "The Gas Fee Magician",
        "The Shill Priestess",
        "The Rugged Emperor",
        "The Moonboy Mirage",
        "The HODL Hermit",
        "The Pump & Dump Wheel",
        "The Rugpull Tower",
        "The Jeet Devil",
        "The Diamond Hand Star"
    ];
    
    string[] private twists = [
        "A jeet with three nipples and a 2g connection will scam you mercilessly.",
        "Since you lacked the guts to sell at the top, your nuts vanish after a disastrous round trip.",
        "Spawned as a manlet among giants, you'll transform into a fruit to snag female attention.",
        "Congrats on a 10000x win, only to see your gains glittering on an ugly rapper's teeth.",
        "Watch your tits sag low and thin, soon serving as a biang-biang noodle simulator in a Chinese culinary school.",
        "Your neckbeard emerges as your greatest asset, outgrowing every shitcoin you've ever held.",
        "Reincarnated as a dwarf, you'll stumble through a crowd of CT egirls, emerging with bruises and a black eye from all the cock slaps.",
        "Your wallet will get drained, and all the funds will be shared by 1.5 billion people, because your seedphrase is \"do the needful [ 4 times ]\"."
    ];
    
    string public placardTemplateURI = "ipfs://QmXsuze57aBAqox6knmKUzoi7ukXbg6RT4zvVexkiDYqH"; // Your actual IPFS CID
    uint256 public tokenId; // Simple counter, starts at 0
    
    // Mapping from token ID to IPFS metadata URI
    mapping(uint256 => string) private _tokenURIs;

    // Events
    event ReadingGenerated(uint256 indexed tokenId, string card1, string card2, string twist);
    event CardValidation(string card, bool isValid);
    event MetadataValidation(string metadataUri, uint256 length);
    event ContractPaused(address indexed by);
    event ContractUnpaused(address indexed by);
    event PlacardTemplateUpdated(string oldURI, string newURI);

    constructor() ERC721("CarrotTards", "CTRD") Ownable() {
        tokenId = 0; // Start from 0, will increment before minting
    }

    // Add a view function to get the next token ID
    function getNextTokenId() public view returns (uint256) {
        return tokenId + 1;
    }

    // Add a view function to get the next twist
    function getNextTwist() public view returns (string memory) {
        return twists[(tokenId + 1) % twists.length];
    }

    // Add a function to check contract state
    function getContractState() public view returns (
        uint256 currentTokenId,
        uint256 totalCards,
        uint256 totalTwists,
        bool isPaused,
        string memory templateURI
    ) {
        return (
            tokenId,
            cards.length,
            twists.length,
            paused(),
            placardTemplateURI
        );
    }

    function drawCards() public view returns (string memory, string memory) {
        uint256 rand1 = uint256(keccak256(abi.encodePacked(block.timestamp, msg.sender, tokenId))) % cards.length;
        uint256 rand2 = uint256(keccak256(abi.encodePacked(block.prevrandao, msg.sender, tokenId))) % cards.length;
        if (rand2 == rand1) {
            rand2 = (rand2 + 1) % cards.length;
        }
        return (cards[rand1], cards[rand2]);
    }

    function readFate(string[2] memory selected, string memory ipfsMetadata) 
        public 
        whenNotPaused 
        nonReentrant 
        returns (uint256) 
    {
        // Validate metadata URI
        emit MetadataValidation(ipfsMetadata, bytes(ipfsMetadata).length);
        require(bytes(ipfsMetadata).length > 0, "Empty metadata URI");
        require(bytes(ipfsMetadata).length <= 256, "Metadata URI too long");
        
        // Validate that both selected cards are in the cards array
        bool card1Valid = false;
        bool card2Valid = false;
        
        // Convert selected cards to bytes for comparison
        bytes memory selected1Bytes = bytes(selected[0]);
        bytes memory selected2Bytes = bytes(selected[1]);
        
        for (uint i = 0; i < cards.length; i++) {
            bytes memory cardBytes = bytes(cards[i]);
            
            // Compare bytes directly
            if (selected1Bytes.length == cardBytes.length) {
                bool isMatch = true;
                for (uint j = 0; j < cardBytes.length; j++) {
                    if (selected1Bytes[j] != cardBytes[j]) {
                        isMatch = false;
                        break;
                    }
                }
                if (isMatch) {
                card1Valid = true;
                    emit CardValidation(selected[0], true);
                }
            }
            
            if (selected2Bytes.length == cardBytes.length) {
                bool isMatch = true;
                for (uint j = 0; j < cardBytes.length; j++) {
                    if (selected2Bytes[j] != cardBytes[j]) {
                        isMatch = false;
                        break;
                    }
                }
                if (isMatch) {
                card2Valid = true;
                    emit CardValidation(selected[1], true);
                }
            }
        }
        
        if (!card1Valid) {
            emit CardValidation(selected[0], false);
        }
        if (!card2Valid) {
            emit CardValidation(selected[1], false);
        }
        
        require(card1Valid && card2Valid, "Invalid card selection");
        
        // Increment token ID and mint
        tokenId++;
        uint256 newTokenId = tokenId;
        
        _safeMint(msg.sender, newTokenId);
        
        // Store the IPFS metadata URI
        _tokenURIs[newTokenId] = ipfsMetadata;
        
        // Generate twist based on tokenId
        string memory twist = twists[newTokenId % twists.length];
        
        // Emit event with card selections and twist
        emit ReadingGenerated(newTokenId, selected[0], selected[1], twist);
        
        return newTokenId;
    }

    function tokenURI(uint256 _tokenId) public view override returns (string memory) {
        require(_ownerOf(_tokenId) != address(0), "Token does not exist");
        return _tokenURIs[_tokenId];
    }
    
    // Function to set the placard template URI (only owner)
    function setPlacardTemplateURI(string memory templateURI) public onlyOwner {
        string memory oldURI = placardTemplateURI;
        placardTemplateURI = templateURI;
        emit PlacardTemplateUpdated(oldURI, templateURI);
    }
    
    // Function to update token URI (public)
    function setTokenURI(uint256 _tokenId, string memory _uri) public {
        require(_ownerOf(_tokenId) != address(0), "Token does not exist");
        require(_ownerOf(_tokenId) == msg.sender, "Only token owner can update metadata");
        _tokenURIs[_tokenId] = _uri;
    }

    // Pause/unpause functions (only owner)
    function pause() public onlyOwner {
        _pause();
        emit ContractPaused(msg.sender);
    }

    function unpause() public onlyOwner {
        _unpause();
        emit ContractUnpaused(msg.sender);
    }

    // The following functions are overrides required by Solidity for multiple inheritance
    function supportsInterface(bytes4 interfaceId) public view override(ERC721, ERC721Enumerable) returns (bool) {
        return super.supportsInterface(interfaceId);
    }

    function _beforeTokenTransfer(address from, address to, uint256 tokenId, uint256 batchSize)
        internal
        override(ERC721, ERC721Enumerable)
    {
        super._beforeTokenTransfer(from, to, tokenId, batchSize);
    }
}
