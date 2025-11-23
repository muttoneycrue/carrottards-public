// Contract interaction
const contractAddress = "0x5dBE01785d2740c73Df23048Bf3d38402559332D"; // MEGA Testnet address
const contractABI = [
    "function drawCards() view returns (string memory, string memory)",
    "function readFate(string[2] memory selected, string memory ipfsMetadata) returns (uint256)",
    "function tokenURI(uint256 _tokenId) view returns (string memory)",
    "function placardTemplateURI() view returns (string memory)",
    "function getNextTokenId() view returns (uint256)",
    "function getNextTwist() view returns (string memory)",
    "function balanceOf(address owner) view returns (uint256)",
    "function tokenOfOwnerByIndex(address owner, uint256 index) view returns (uint256)",
    "event ReadingGenerated(uint256 indexed tokenId, string card1, string card2, string twist)",
    "function owner() view returns (address)",
    "function setPlacardTemplateURI(string memory uri)",
    "function tokenId() view returns (uint256)",
    "function twists(uint256 index) view returns (string memory)",
    "function setTokenURI(uint256 tokenId, string memory uri)",
    "function getContractState() view returns (uint256, uint256, uint256, bool, string memory)",
    "function pause()",
    "function unpause()",
    "function paused() view returns (bool)",
    "event ContractPaused(address indexed by)",
    "event ContractUnpaused(address indexed by)",
    "event PlacardTemplateUpdated(string oldURI, string newURI)"
];

// Network configuration
const MEGAETH_NETWORK = {
    chainId: '0x18c6', // 6342 in hex
    chainName: 'MEGA Testnet',
    nativeCurrency: {
        name: 'MEGA Testnet Ether',
        symbol: 'ETH',
        decimals: 18
    },
    rpcUrls: ['https://carrot.megaeth.com/rpc'],
    blockExplorerUrls: ['https://megaexplorer.xyz']
};

let provider;
let signer;
let contract;

// Check if contract is initialized
function isContractInitialized() {
    return contract && provider && signer;
}

// Check if ethers is available
function checkEthers() {
    if (typeof window.ethers === 'undefined') {
        throw new Error('ethers.js is not loaded. Please refresh the page.');
    }
    return true;
}

// Function to check contract ownership
async function checkContractOwnership() {
    try {
        if (!isContractInitialized()) {
            throw new Error('Contract not initialized');
        }

        const address = await signer.getAddress();
        const owner = await contract.owner();
        const isOwner = owner.toLowerCase() === address.toLowerCase();
        
        console.log('Current address:', address);
        console.log('Contract owner:', owner);
        console.log('Is current address owner?', isOwner);
        
        return isOwner;
    } catch (error) {
        console.error('Error checking contract ownership:', error);
        return false;
    }
}

// Initialize contract
async function initializeContract() {
    try {
        console.log("Initializing contract...");
        checkEthers();
        
        if (!window.ethereum) {
            throw new Error('MetaMask not found');
        }
        
        // Create provider and signer
        provider = new window.ethers.providers.Web3Provider(window.ethereum);
        signer = provider.getSigner();
        
        // Get network info
        const network = await provider.getNetwork();
        console.log("Connected to network:", network);

        // Check if we're on MegaEth
        if (network.chainId !== 6342) {
            console.error("Wrong network:", network.chainId);
            try {
                // Try to switch to MegaEth
                await window.ethereum.request({
                    method: 'wallet_switchEthereumChain',
                    params: [{ chainId: MEGAETH_NETWORK.chainId }],
                });
                // Wait for network switch
                await new Promise(resolve => setTimeout(resolve, 1000));
                // Get updated network info
                const newNetwork = await provider.getNetwork();
                console.log("Switched to network:", newNetwork);
            } catch (switchError) {
                // If the network is not added to MetaMask, add it
                if (switchError.code === 4902) {
                    try {
                        await window.ethereum.request({
                            method: 'wallet_addEthereumChain',
                            params: [MEGAETH_NETWORK],
                        });
                        // Wait for network addition
                        await new Promise(resolve => setTimeout(resolve, 1000));
                        // Get updated network info
                        const newNetwork = await provider.getNetwork();
                        console.log("Added and switched to network:", newNetwork);
                    } catch (addError) {
                        console.error("Error adding MegaEth network:", addError);
                        throw new Error('Please add MegaEth network to MetaMask');
                    }
                } else {
                    console.error("Error switching to MegaEth:", switchError);
                    throw new Error('Please switch to MegaEth network');
                }
            }
        }
        
        // Initialize contract after network is confirmed
        contract = new window.ethers.Contract(contractAddress, contractABI, signer);
        
        // Verify contract connection by making a simple call
        try {
            const name = await contract.name();
            console.log("Contract name:", name);
        } catch (error) {
            console.error("Error verifying contract connection:", error);
            throw new Error('Failed to connect to contract. Please ensure you are on the correct network.');
        }
        
        // Check ownership
        await checkContractOwnership();
        
        console.log("Contract initialized successfully");
        return true;
    } catch (error) {
        console.error("Error initializing contract:", error);
        showError(error.message, ErrorTypes.CONTRACT);
        return false;
    }
}

// Connect to MegaEth network
async function connectToMegaEth() {
    console.log("Starting connection process...");
    
    try {
        // Check if ethers is available
        checkEthers();
        
        // Basic MetaMask check
        if (!window.ethereum) {
            console.error("No ethereum object found");
            showError('Please install MetaMask to use this feature!', ErrorTypes.WALLET);
            return false;
        }

        // Request account access
        console.log("Requesting account access...");
        const accounts = await window.ethereum.request({ 
            method: 'eth_requestAccounts' 
        });
        console.log("Accounts received:", accounts);

        if (!accounts || accounts.length === 0) {
            console.error("No accounts received");
            showError('Please connect your wallet', ErrorTypes.WALLET);
            return false;
        }

        // Create provider and signer
        console.log("Creating provider and signer...");
        provider = new window.ethers.providers.Web3Provider(window.ethereum);
        signer = provider.getSigner();
        
        // Get network info
        const network = await provider.getNetwork();
        console.log("Connected to network:", network);

        // Check if we're on MegaEth
        if (network.chainId !== 6342) {
            console.error("Wrong network:", network.chainId);
            try {
                // Try to switch to MegaEth
                await window.ethereum.request({
                    method: 'wallet_switchEthereumChain',
                    params: [{ chainId: MEGAETH_NETWORK.chainId }],
                });
            } catch (switchError) {
                // If the network is not added to MetaMask, add it
                if (switchError.code === 4902) {
                    try {
                        await window.ethereum.request({
                            method: 'wallet_addEthereumChain',
                            params: [MEGAETH_NETWORK],
                        });
                    } catch (addError) {
                        console.error("Error adding MegaEth network:", addError);
                        showError('Please add MegaEth network to MetaMask', ErrorTypes.NETWORK);
                        return false;
                    }
                } else {
                    console.error("Error switching to MegaEth:", switchError);
                    showError('Please switch to MegaEth network', ErrorTypes.NETWORK);
                    return false;
                }
            }
        }

        // Initialize contract
        console.log("Initializing contract...");
        contract = new window.ethers.Contract(contractAddress, contractABI, signer);

        // Get current address
        const address = await signer.getAddress();
        console.log("Connected address:", address);
        
        // Check if we're the owner
        const owner = await contract.owner();
        console.log("Contract owner:", owner);
        console.log("Is current address owner?", owner.toLowerCase() === address.toLowerCase());
        
        // Update UI
        const walletStatus = document.getElementById('walletStatus');
        if (walletStatus) {
            walletStatus.textContent = `Connected to MegaEth: ${address.slice(0, 6)}...${address.slice(-4)}`;
        }

        // Enable mint button
        const mintNFTBtn = document.getElementById('mintNFT');
        if (mintNFTBtn) {
            mintNFTBtn.disabled = false;
        }

        // Load user's NFTs
        await loadUserNFTs();

        console.log("Connection successful!");
        return true;

    } catch (error) {
        console.error("Connection error:", error);
        showError(`Connection error: ${error.message}`, ErrorTypes.WALLET);
        return false;
    }
}

// Import Pinata functions
import { generateAndUploadNFTMetadata, createAndUploadNFTImage, PINATA_GATEWAY } from './pinata.js';

// Load user's NFTs
async function loadUserNFTs() {
    try {
        console.log("Starting loadUserNFTs...");
        if (!isContractInitialized()) {
            console.error("Contract not initialized");
            return;
        }

        const address = await signer.getAddress();
        console.log("Loading NFTs for address:", address);
        const balance = await contract.balanceOf(address);
        console.log("NFT balance:", balance.toString());
        
        const nftContainer = document.getElementById('userNFTs');
        if (!nftContainer) {
            console.error("NFT container element not found");
            return;
        }

        nftContainer.innerHTML = `
            <div class="nft-header">
                <h3>Your NFT Collection</h3>
                <button id="refreshNFTs" class="refresh-button" title="Refresh your NFT collection">
                    <span>🔄</span> Refresh
                </button>
            </div>
        `;
        
        if (balance.toNumber() === 0) {
            console.log("No NFTs found for address");
            nftContainer.innerHTML += '<p>No NFTs found. Mint one to get started!</p>';
            return;
        }

        const nftGrid = document.createElement('div');
        nftGrid.className = 'nft-grid';

        // Fetch each NFT's details
        for (let i = 0; i < balance.toNumber(); i++) {
            try {
                console.log(`Loading NFT ${i + 1} of ${balance.toNumber()}`);
                const tokenId = await contract.tokenOfOwnerByIndex(address, i);
                console.log("Token ID:", tokenId.toString());
                const tokenURI = await contract.tokenURI(tokenId);
                console.log("Token URI:", tokenURI);
                
                // Convert IPFS URI to HTTP URL
                const metadataUrl = tokenURI.replace('ipfs://', PINATA_GATEWAY);
                console.log("Metadata URL:", metadataUrl);
                
                // Fetch metadata
                const response = await fetch(metadataUrl);
                if (!response.ok) {
                    console.error(`Failed to fetch metadata for token ${tokenId}:`, response.statusText);
                    continue;
                }
                const metadata = await response.json();
                console.log("Metadata:", metadata);
                
                // Convert image IPFS URI to HTTP URL
                const imageUrl = metadata.image.replace('ipfs://', PINATA_GATEWAY);
                console.log("Image URL:", imageUrl);
                
                // Create share text with website link and reading details
                const cardReading = metadata.attributes.find(attr => attr.trait_type === "Card Reading")?.value || "";
                const twist = metadata.attributes.find(attr => attr.trait_type === "Twist")?.value || "";
                const shareText = getShareMessage();
                const encodedShareText = encodeURIComponent(shareText);
                const twitterShareUrl = `https://twitter.com/intent/tweet?text=${encodedShareText}`;
                
                // Create NFT card
                const nftCard = document.createElement('div');
                nftCard.className = 'nft-card';
                nftCard.innerHTML = `
                    <div class="nft-placard">
                        <img src="${imageUrl}" alt="NFT Reading" onerror="this.onerror=null; this.src='/assets/cards/reading placard.jpg';">
                    </div>
                    <div class="nft-details">
                        <p>Token ID: ${tokenId.toString()}</p>
                        <div class="nft-links">
                            <a href="https://megaexplorer.xyz/token/${contractAddress}?a=${tokenId}" 
                               target="_blank" 
                               class="explorer-link">
                                <i class="fas fa-external-link-alt"></i> View on Explorer
                            </a>
                            <a href="${twitterShareUrl}" 
                               target="_blank" 
                               class="share-link" 
                               onclick="window.open(this.href, 'Share on Twitter', 'width=600,height=400'); return false;">
                                <i class="fab fa-twitter"></i> Share on Twitter
                            </a>
                        </div>
                    </div>
                `;
                
                nftGrid.appendChild(nftCard);
            } catch (error) {
                console.error(`Error loading NFT at index ${i}:`, error);
                continue;
            }
        }

        nftContainer.appendChild(nftGrid);
        console.log("Finished loading NFTs");

        // Add refresh button functionality
        const refreshButton = document.getElementById('refreshNFTs');
        if (refreshButton) {
            refreshButton.onclick = loadUserNFTs;
        }
    } catch (error) {
        console.error("Error loading NFTs:", error);
        showError(`Error loading NFTs: ${error.message}`, ErrorTypes.CONTRACT);
    }
}

// Draw cards from contract
async function drawCardsFromContract() {
    try {
        const [card1, card2] = await contract.drawCards();
        return [card1, card2];
    } catch (error) {
        console.error('Error drawing cards:', error);
        return null;
    }
}

// Error handling utilities
const ErrorTypes = {
    NETWORK: 'network',
    CONTRACT: 'contract',
    USER: 'user',
    WALLET: 'wallet',
    TRANSACTION: 'transaction'
};

let errorCount = 0;

function showError(message, type = ErrorTypes.USER) {
    const errorDiv = document.createElement('div');
    errorDiv.className = `error-message ${type}`;
    errorDiv.style.top = `${20 + (errorCount * 80)}px`; // Stack errors vertically
    errorCount++;
    
    errorDiv.innerHTML = `
        <div class="error-content">
            <span class="error-icon">⚠️</span>
            <span class="error-text">${message}</span>
        </div>
        <button class="error-close">×</button>
    `;
    
    // Add close button functionality
    errorDiv.querySelector('.error-close').onclick = () => {
        errorDiv.remove();
        errorCount--;
        // Reposition remaining errors
        document.querySelectorAll('.error-message').forEach((err, index) => {
            err.style.top = `${20 + (index * 80)}px`;
        });
    };
    
    // Auto-remove after 10 seconds
    setTimeout(() => {
        if (errorDiv.parentNode) {
            errorDiv.remove();
            errorCount--;
            // Reposition remaining errors
            document.querySelectorAll('.error-message').forEach((err, index) => {
                err.style.top = `${20 + (index * 80)}px`;
            });
        }
    }, 10000);
    
    document.querySelector('.nft-display').appendChild(errorDiv);

    if (type === ErrorTypes.NETWORK) {
        message = message.replace('MegaEth', 'MEGA Testnet');
    }
}

// Disconnect wallet
async function disconnectWallet() {
    const walletButton = document.getElementById('connectWallet');
    const walletStatus = document.getElementById('walletStatus');
    
    walletButton.textContent = 'Connect Wallet';
    walletButton.classList.remove('connected');
    walletButton.classList.add('disconnected');
    walletStatus.textContent = 'Wallet not connected';
    
    // Reset click handler to connect
    walletButton.onclick = connectToMegaEth;
    
    // Clear contract state
    provider = null;
    signer = null;
    contract = null;
    
    // Disable mint button
    const mintButton = document.getElementById('mintNFT');
    if (mintButton) {
        mintButton.disabled = true;
    }

    // Clear NFT display
    const nftContainer = document.getElementById('userNFTs');
    if (nftContainer) {
        nftContainer.innerHTML = '';
    }
}

// Initialize wallet button
document.addEventListener('DOMContentLoaded', function() {
    console.log("DOM loaded, initializing wallet button...");
    const walletButton = document.getElementById('connectWallet');
    if (walletButton) {
        console.log("Found wallet button, adding click handler");
        walletButton.classList.add('disconnected');
        walletButton.onclick = async () => {
            console.log("Wallet button clicked");
            const connected = await connectToMegaEth();
            if (connected) {
                walletButton.textContent = 'Disconnect Wallet';
                walletButton.classList.remove('disconnected');
                walletButton.classList.add('connected');
                walletButton.onclick = disconnectWallet;
            }
        };
    } else {
        console.error("Wallet button not found!");
    }
});

// Show transaction status
function showTransactionStatus(message) {
    const statusDiv = document.createElement('div');
    statusDiv.className = 'status-message';
    statusDiv.style.top = `${20 + (errorCount * 80)}px`;
    errorCount++;
    
    statusDiv.innerHTML = `
        <div class="status-content">
            <span class="status-icon">⏳</span>
            <span class="status-text">${message}</span>
        </div>
        <button class="status-close">×</button>
    `;
    
    // Add close button functionality
    statusDiv.querySelector('.status-close').onclick = () => {
        statusDiv.remove();
        errorCount--;
        // Reposition remaining messages
        document.querySelectorAll('.status-message, .error-message').forEach((msg, index) => {
            msg.style.top = `${20 + (index * 80)}px`;
        });
    };
    
    // Auto-remove after 30 seconds (increased from 10)
    setTimeout(() => {
        if (statusDiv.parentNode) {
            statusDiv.remove();
            errorCount--;
            // Reposition remaining messages
            document.querySelectorAll('.status-message, .error-message').forEach((msg, index) => {
                msg.style.top = `${20 + (index * 80)}px`;
            });
        }
    }, 30000);
    
    document.querySelector('.nft-display').appendChild(statusDiv);
}

// Add function to check contract state
async function checkContractState() {
    try {
        if (!isContractInitialized()) {
            const initialized = await initializeContract();
            if (!initialized) {
                throw new Error('Failed to initialize contract');
            }
        }

        const [currentTokenId, totalCards, totalTwists, isPaused, templateURI] = await contract.getContractState();
        
        console.log('Contract State:');
        console.log('- Current Token ID:', currentTokenId.toString());
        console.log('- Total Cards:', totalCards.toString());
        console.log('- Total Twists:', totalTwists.toString());
        console.log('- Is Paused:', isPaused);
        console.log('- Template URI:', templateURI);

        return {
            currentTokenId: currentTokenId.toString(),
            totalCards: totalCards.toString(),
            totalTwists: totalTwists.toString(),
            isPaused,
            templateURI
        };
    } catch (error) {
        console.error('Error checking contract state:', error);
        throw error;
    }
}

// Update generateReadingAndMint to check contract state first
async function generateReadingAndMint(selectedCards) {
    try {
        console.log("Starting generateReadingAndMint...");
        
        // Initialize contract if not already initialized
        if (!isContractInitialized()) {
            console.log("Contract not initialized, initializing now...");
            const initialized = await initializeContract();
            if (!initialized) {
                throw new Error('Failed to initialize contract. Please ensure you are connected to the correct network.');
            }
        }

        // Check contract state before proceeding
        const state = await checkContractState();
        if (state.isPaused) {
            throw new Error('Contract is currently paused. Please try again later.');
        }

        // Verify network connection before proceeding
        const network = await provider.getNetwork();
        if (network.chainId !== 6342) {
            throw new Error('Please switch to MEGA Testnet to mint NFTs');
        }

        // Get all valid card names from the contract
        const validCardNames = [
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

        // Validate selected cards
        const cardNames = selectedCards.map(card => {
            if (!card || !card.name) {
                throw new Error('Invalid card data');
            }
            console.log('Validating card name:', card.name);
            if (!validCardNames.includes(card.name)) {
                console.error('Invalid card name:', card.name);
                console.log('Valid card names:', validCardNames);
                throw new Error(`Invalid card name: ${card.name}`);
            }
            return card.name;
        });
        
        console.log('Validated card names:', cardNames);

        // Show loading state
        const mintNFTBtn = document.getElementById('mintNFT');
        if (mintNFTBtn) {
            mintNFTBtn.disabled = true;
            mintNFTBtn.textContent = 'Preparing NFT...';
        }

        // Precompute next tokenId and twist so we can build final metadata BEFORE sending tx
        showTransactionStatus('Preparing your reading...');
        const nextTokenIdBN = await contract.getNextTokenId();
        const tokenId = nextTokenIdBN; // ethers v5 BigNumber
        const twist = await contract.getNextTwist();
        console.log('Next Token ID (predicted):', tokenId.toString());
        console.log('Next Twist (predicted):', twist);

        // Create image and metadata with predicted values
        showTransactionStatus('Creating NFT image...');
        const imageUri = await createAndUploadNFTImage(cardNames[0], cardNames[1], twist);
        showTransactionStatus('Uploading NFT metadata...');
        const metadataUri = await generateAndUploadNFTMetadata(tokenId, cardNames[0], cardNames[1], imageUri, twist);

        // Now mint in a SINGLE transaction with the final metadata URI
        showTransactionStatus('Minting NFT...');
        const tx = await contract.readFate([cardNames[0], cardNames[1]], metadataUri, {
            gasLimit: 5000000
        });
        console.log('Transaction sent:', tx.hash);
        showTransactionStatus(`Transaction sent! Hash: ${tx.hash}`);
        const receipt = await tx.wait();
        console.log('Transaction receipt:', receipt);
        const event = receipt.events.find(e => e.event === 'ReadingGenerated');
        if (!event || !event.args) {
            throw new Error('No valid ReadingGenerated event found');
        }
        const mintedTokenId = event.args.tokenId;
        const mintedTwist = event.args.twist;
        console.log('Minted Token ID:', mintedTokenId.toString());
        console.log('Minted Twist:', mintedTwist);

        // Update UI with success message and links
        const successMessage = `
            NFT minted successfully!<br>
            Token ID: ${mintedTokenId}<br>
            <a href="https://megaexplorer.xyz/token/${contractAddress}?a=${mintedTokenId}" 
                       target="_blank" 
                       class="view-nft-link">
                View NFT on Explorer
            </a>
        `;
        showTransactionStatus(successMessage);
        
        // Update mint button
        if (mintNFTBtn) {
            mintNFTBtn.textContent = 'NFT Minted!';
            mintNFTBtn.disabled = true;
        }

        // Display the reading with the twist
        const readingSection = document.getElementById('readingSection');
        const readingTwist = document.getElementById('readingTwist');
        if (readingSection && readingTwist) {
            const reading = `${cardNames[0]} to ${cardNames[1]}, ${twist}`;
            readingTwist.textContent = reading;
            readingSection.classList.add('active');
        }

        // Create and display the NFT card immediately
        const nftContainer = document.getElementById('userNFTs');
        if (nftContainer) {
            // Convert IPFS URI to HTTP URL
            const metadataUrl = metadataUri.replace('ipfs://', PINATA_GATEWAY);
            console.log("Fetching metadata from:", metadataUrl);
            
            // Fetch metadata
            const response = await fetch(metadataUrl);
            if (!response.ok) {
                throw new Error(`Failed to fetch metadata: ${response.statusText}`);
            }
            const metadata = await response.json();
            console.log("Metadata:", metadata);
            
            // Convert image IPFS URI to HTTP URL
            const imageUrl = metadata.image.replace('ipfs://', PINATA_GATEWAY);
            console.log("Image URL:", imageUrl);
            
            // Create NFT card
            const nftCard = document.createElement('div');
            nftCard.className = 'nft-card';
            
            // Create share text with website link and reading details
            const shareText = getShareMessage();
            const encodedShareText = encodeURIComponent(shareText);
            const twitterShareUrl = `https://twitter.com/intent/tweet?text=${encodedShareText}`;

            nftCard.innerHTML = `
                <div class="nft-placard">
                    <img src="${imageUrl}" alt="NFT Reading" onerror="this.onerror=null; this.src='/assets/cards/reading placard.jpg';">
                </div>
                <div class="nft-details">
                    <p>Token ID: ${mintedTokenId.toString()}</p>
                    <div class="nft-links">
                        <a href="https://megaexplorer.xyz/token/${contractAddress}?a=${mintedTokenId}" 
                           target="_blank" 
                           class="explorer-link">
                            <i class="fas fa-external-link-alt"></i> View on Explorer
                        </a>
                        <a href="${twitterShareUrl}" 
                           target="_blank" 
                           class="share-link" 
                           onclick="window.open(this.href, 'Share on Twitter', 'width=600,height=400'); return false;">
                            <i class="fab fa-twitter"></i> Share on Twitter
                        </a>
                    </div>
                </div>
            `;
            
            // Add the new NFT card at the top of the grid
            const nftGrid = nftContainer.querySelector('.nft-grid');
            if (nftGrid) {
                nftGrid.insertBefore(nftCard, nftGrid.firstChild);
            } else {
                // If no grid exists yet, create one
                const newGrid = document.createElement('div');
                newGrid.className = 'nft-grid';
                newGrid.appendChild(nftCard);
                nftContainer.appendChild(newGrid);
            }
        }

        return tokenId;
    } catch (error) {
        console.error('Error in generateReadingAndMint:', error);
        showError(error.message);
        
        // Reset mint button
        const mintNFTBtn = document.getElementById('mintNFT');
        if (mintNFTBtn) {
            mintNFTBtn.disabled = false;
            mintNFTBtn.textContent = 'Mint NFT';
        }
        
        throw error;
    }
}

// Function to update placard template URI
async function updatePlacardTemplateURI(ipfsUri) {
    try {
        if (!isContractInitialized()) {
            throw new Error('Contract not initialized');
        }

        const address = await signer.getAddress();
        const owner = await contract.owner();
        
        if (owner.toLowerCase() !== address.toLowerCase()) {
            throw new Error('Only contract owner can update placard template URI');
        }

        console.log('Updating placard template URI to:', ipfsUri);
        const tx = await contract.setPlacardTemplateURI(ipfsUri);
        await tx.wait();
        console.log('Placard template URI updated successfully');
        
        return true;
    } catch (error) {
        console.error('Error updating placard template URI:', error);
        throw error;
    }
}

// Export functions
export {
    connectToMegaEth,
    disconnectWallet,
    generateReadingAndMint,
    isContractInitialized,
    showError,
    ErrorTypes,
    updatePlacardTemplateURI
};

// Update reading display
function updateReadingDisplay(card1, card2, twist) {
    const readingDisplay = document.querySelector('.reading-display');
    if (readingDisplay) {
        readingDisplay.innerHTML = `
            <div class="reading-text">
                <h3>Your Reading</h3>
                <p>${card1}</p>
                <p>to</p>
                <p>${card2}</p>
                <p class="twist-text">${twist}</p>
            </div>
        `;
    }
}

// Twitter share functionality
function getShareMessage() {
    return `🔮 I just got my mystical crypto fortune reading from CarrotTards! 🥕✨\n\n` +
           `Want to discover your own fortune? Get your reading here:\n` +
           `https://carrot-tards.vercel.app\n\n` +
           `#CarrotTards #NFT #CryptoFortune #Web3`;
}

function shareNFT(tokenId) {
    const shareText = getShareMessage();
    const encodedShareText = encodeURIComponent(shareText);
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodedShareText}`;
    window.open(twitterUrl, '_blank');
}

function displayNFTs(nfts) {
    const nftContainer = document.getElementById('nftContainer');
    nftContainer.innerHTML = '';

    nfts.forEach(nft => {
        const nftElement = document.createElement('div');
        nftElement.className = 'nft-item';
        
        const shareText = getShareMessage();
        const encodedShareText = encodeURIComponent(shareText);
        const twitterShareUrl = `https://twitter.com/intent/tweet?text=${encodedShareText}`;

        nftElement.innerHTML = `
            <div class="nft-image">
                <img src="${nft.image}" alt="NFT #${nft.tokenId}" />
            </div>
            <div class="nft-details">
                <h3>NFT #${nft.tokenId}</h3>
                <p><strong>Card Reading:</strong> ${nft.cardReading}</p>
                <p><strong>Twist:</strong> ${nft.twist}</p>
                <div class="nft-links">
                    <a href="https://megaexplorer.xyz/token/${contractAddress}/${nft.tokenId}" target="_blank" class="explorer-link">View on Explorer</a>
                    <a href="${twitterShareUrl}" target="_blank" class="share-link" onclick="window.open(this.href, 'Share on Twitter', 'width=600,height=400'); return false;">
                        <i class="fab fa-twitter"></i> Share on Twitter
                    </a>
                </div>
            </div>
        `;
        
        nftContainer.appendChild(nftElement);
    });
}

// Network validation
async function validateNetwork() {
  if (!window.ethereum) {
    throw new Error("Please install MetaMask to interact with this dApp");
  }

  const chainId = await window.ethereum.request({ method: "eth_chainId" });
  if (chainId !== "0x18C6") {
    throw new Error(
      `Please switch to MEGA Testnet in MetaMask. ` +
      `Current network: ${getNetworkName(chainId)}. ` +
      `Required network: MEGA Testnet (Chain ID: 6342)`
    );
  }
}

function getNetworkName(chainId) {
  const networks = {
    "0x1": "Ethereum Mainnet",
    "0x5": "Goerli Testnet",
    "0xaa36a7": "Sepolia Testnet",
    "0x18C6": "MEGA Testnet"
  };
  return networks[chainId] || `Unknown Network (Chain ID: ${parseInt(chainId, 16)})`;
}

// Add network to MetaMask
async function addMegaNetwork() {
  try {
    await window.ethereum.request({
      method: "wallet_addEthereumChain",
      params: [{
        chainId: "0x18C6",
        chainName: "MEGA Testnet",
        nativeCurrency: {
          name: "MEGA",
          symbol: "MEGA",
          decimals: 18
        },
        rpcUrls: ["https://carrot.megaeth.com/rpc"],
        blockExplorerUrls: ["https://explorer.megaeth.com"]
      }]
    });
  } catch (error) {
    console.error("Error adding network:", error);
    throw new Error("Failed to add MEGA Testnet to MetaMask. Please add it manually.");
  }
}

// Update mint function to include network validation
async function mintNFT() {
  try {
    await validateNetwork();
    // ... existing minting code ...
  } catch (error) {
    if (error.message.includes("switch to")) {
      // Show network switch UI
      const shouldSwitch = confirm(
        `${error.message}\n\nWould you like to switch to MEGA Testnet now?`
      );
      if (shouldSwitch) {
        try {
          await window.ethereum.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: "0x18C6" }]
          });
          // Retry minting after network switch
          return mintNFT();
        } catch (switchError) {
          if (switchError.code === 4902) {
            // Network not added to MetaMask
            const shouldAdd = confirm(
              `MEGA Testnet is not added to MetaMask. Would you like to add it now?`
            );
            if (shouldAdd) {
              await addMegaNetwork();
              return mintNFT();
            }
          }
          throw switchError;
        }
      }
    }
    throw error;
  }
}

// Update updateMetadata function to include network validation
async function updateMetadata(tokenId, newMetadata) {
  try {
    await validateNetwork();
    // ... existing updateMetadata code ...
  } catch (error) {
    if (error.message.includes("switch to")) {
      // Show network switch UI
      const shouldSwitch = confirm(
        `${error.message}\n\nWould you like to switch to MEGA Testnet now?`
      );
      if (shouldSwitch) {
        try {
          await window.ethereum.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: "0x18C6" }]
          });
          // Retry update after network switch
          return updateMetadata(tokenId, newMetadata);
        } catch (switchError) {
          if (switchError.code === 4902) {
            // Network not added to MetaMask
            const shouldAdd = confirm(
              `MEGA Testnet is not added to MetaMask. Would you like to add it now?`
            );
            if (shouldAdd) {
              await addMegaNetwork();
              return updateMetadata(tokenId, newMetadata);
            }
          }
          throw switchError;
        }
      }
    }
    throw error;
  }
} 