// Import cards and functions from cards.js
import { cards, createCardPreview, loadCards } from './cards.js';
import { connectToMegaEth, disconnectWallet, generateReadingAndMint, showError, ErrorTypes } from './contract.js';

// Reading system
let selectedCards = [];
const MAX_CARDS = 2; // Changed to 2 to match contract

// Function to handle card selection
function handleCardSelection(card) {
    console.log("Card selected:", card.name);
    
    // Check if card is already selected
    const existingIndex = selectedCards.findIndex(c => c.name === card.name);
    if (existingIndex !== -1) {
        // Deselect the card
        selectedCards.splice(existingIndex, 1);
        const cardElement = document.querySelector(`[data-card-name="${card.name}"]`);
        if (cardElement) {
            cardElement.classList.remove('selected');
        }
        console.log("Card deselected:", card.name);
    } else {
        // Check if we've reached the maximum number of cards
        if (selectedCards.length >= MAX_CARDS) {
            // If max cards reached, remove the first selected card
            const removedCard = selectedCards.shift();
            const removedCardElement = document.querySelector(`[data-card-name="${removedCard.name}"]`);
            if (removedCardElement) {
                removedCardElement.classList.remove('selected');
            }
            console.log("Removed first card:", removedCard.name);
        }
        // Add new card to selection
        selectedCards.push(card);
        const cardElement = document.querySelector(`[data-card-name="${card.name}"]`);
        if (cardElement) {
            cardElement.classList.add('selected');
        }
        console.log("Card selected:", card.name);
    }
    
    console.log("Selected cards:", selectedCards);
    
    // Update UI
    updateSelectedCardsDisplay();
    
    // Show/hide mint button based on selection
    const mintNFTBtn = document.getElementById('mintNFT');
    if (mintNFTBtn) {
        mintNFTBtn.disabled = selectedCards.length !== MAX_CARDS;
    }
}

// Function to update selected cards display
function updateSelectedCardsDisplay() {
    const selectedCardsContainer = document.getElementById('selectedCards');
    const mintButton = document.getElementById('mintNFT');
    
    if (!selectedCardsContainer || !mintButton) return;
    
    // Clear existing display
    selectedCardsContainer.innerHTML = '';
    
    // Add selected cards
    selectedCards.forEach(card => {
        const cardElement = createCardPreview(card);
        cardElement.classList.add('selected');
        // Add click handler for deselection
        cardElement.addEventListener('click', () => handleCardSelection(card));
        selectedCardsContainer.appendChild(cardElement);
    });
    
    // Update mint button state
    mintButton.disabled = selectedCards.length !== 2;
}

// Function to update card grid
function updateCardGrid() {
    const cardGrid = document.querySelector('.card-grid');
    if (!cardGrid) return;
    
    // Update each card's appearance
    const cardElements = cardGrid.querySelectorAll('.card-preview');
    cardElements.forEach(cardElement => {
        const cardName = cardElement.querySelector('.card-name').textContent;
        const isSelected = selectedCards.some(card => card.name === cardName);
        cardElement.classList.toggle('selected', isSelected);
    });
}

// Function to display reading after minting
function displayReading(card1, card2, twist) {
    const readingSection = document.getElementById('readingSection');
    const readingTwist = document.getElementById('readingTwist');
    
    // Create the reading in the format "[Card 1] to [Card 2], [Twist]"
    const reading = `${card1} to ${card2}, ${twist}`;
    readingTwist.textContent = reading;
    
    // Show the reading section
    readingSection.classList.add('active');
}

// Function to initialize card grid
function initializeCardGrid() {
    console.log("Initializing card grid...");
    const cardGrid = document.querySelector('.card-grid');
    if (!cardGrid) {
        console.error("Card grid element not found");
        return;
    }

    // Clear existing cards
    cardGrid.innerHTML = '';

    // Add card previews
    cards.forEach(card => {
        console.log("Creating card preview for:", card.name);
        const cardElement = createCardPreview(card);
        cardElement.setAttribute('data-card-name', card.name);
        cardElement.addEventListener('click', () => handleCardSelection(card));
        cardGrid.appendChild(cardElement);
    });
}

// Function to check and update authorized frontend button
async function updateAuthorizedFrontendButton() {
    const setFrontendBtn = document.getElementById('setAuthorizedFrontend');
    if (!setFrontendBtn) return;

    try {
        const address = await window.ethereum.request({ method: 'eth_requestAccounts' });
        if (!address || address.length === 0) return;

        const provider = new ethers.providers.Web3Provider(window.ethereum);
        const contract = new ethers.Contract(
            "0x8C2d94D33B6078aD6061883b02a3616127E7BF97",
            [
                "function owner() view returns (address)",
                "function getAuthorizedFrontend() view returns (address)",
                "function isFrontendLocked() view returns (bool)"
            ],
            provider
        );

        const owner = await contract.owner();
        const authorizedFrontend = await contract.getAuthorizedFrontend();
        const isFrontendLocked = await contract.isFrontendLocked();

        if (owner.toLowerCase() === address[0].toLowerCase() && !isFrontendLocked) {
            setFrontendBtn.style.display = 'block';
            setFrontendBtn.onclick = async () => {
                try {
                    const signer = provider.getSigner();
                    const contractWithSigner = contract.connect(signer);
                    const tx = await contractWithSigner.setAuthorizedFrontend(address[0]);
                    await tx.wait();
                    setFrontendBtn.style.display = 'none';
                } catch (error) {
                    console.error('Error setting authorized frontend:', error);
                }
            };
        } else {
            setFrontendBtn.style.display = 'none';
        }
    } catch (error) {
        console.error('Error checking authorized frontend:', error);
    }
}

async function checkNetwork() {
    if (typeof window.ethereum !== 'undefined') {
        try {
            const chainId = await window.ethereum.request({ method: 'eth_chainId' });
            const networkInfo = document.getElementById('network-info');
            
            if (chainId === '0x18c6') { // 6342 in hex
                networkInfo.innerHTML = '<p>Connected to MEGA Testnet</p>';
                networkInfo.style.backgroundColor = '#d4edda';
                return true;
            } else {
                networkInfo.innerHTML = `
                    <p>Please switch to MEGA Testnet</p>
                    <p>Current Network ID: ${parseInt(chainId, 16)}</p>
                    <p>Required Network ID: 6342</p>
                    <button onclick="switchToMegaETH()">Switch Network</button>
                `;
                networkInfo.style.backgroundColor = '#f8d7da';
                return false;
            }
        } catch (error) {
            console.error('Error checking network:', error);
            return false;
        }
    }
    return false;
}

async function switchToMegaETH() {
    try {
        await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: '0x18c6' }], // 6342 in hex
        });
    } catch (switchError) {
        // This error code indicates that the chain has not been added to MetaMask.
        if (switchError.code === 4902) {
            try {
                await window.ethereum.request({
                    method: 'wallet_addEthereumChain',
                    params: [{
                        chainId: '0x18c6',
                        chainName: 'MEGA Testnet',
                        nativeCurrency: {
                            name: 'MEGA Testnet Ether',
                            symbol: 'ETH',
                            decimals: 18
                        },
                        rpcUrls: ['https://carrot.megaeth.com/rpc'],
                        blockExplorerUrls: ['https://megaexplorer.xyz']
                    }],
                });
            } catch (addError) {
                console.error('Error adding MEGA Testnet:', addError);
            }
        }
    }
}

// Update the connectWallet function
async function connectWallet() {
    if (typeof window.ethereum !== 'undefined') {
        try {
            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            const account = accounts[0];
            
            // Check network after connecting
            const isCorrectNetwork = await checkNetwork();
            if (!isCorrectNetwork) {
                return;
            }
            
            document.getElementById('wallet-info').textContent = `Connected: ${account.substring(0, 6)}...${account.substring(38)}`;
            document.getElementById('mint-section').style.display = 'block';
            
            // Listen for network changes
            window.ethereum.on('chainChanged', (chainId) => {
                checkNetwork();
            });
            
        } catch (error) {
            console.error('Error connecting wallet:', error);
        }
    } else {
        alert('Please install MetaMask to use this feature');
    }
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM loaded, initializing page...");
    
    // Initialize card grid
    initializeCardGrid();
    
    // Initialize wallet button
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
    
    // Initialize mint button
    const mintNFTBtn = document.getElementById('mintNFT');
    if (mintNFTBtn) {
        mintNFTBtn.onclick = async () => {
            if (selectedCards.length !== 2) {
                showError('Please select exactly two cards', ErrorTypes.USER);
                return;
            }
            try {
                const tokenId = await generateReadingAndMint(selectedCards);
                if (tokenId) {
                    console.log('NFT minted successfully with token ID:', tokenId);
                }
            } catch (error) {
                console.error('Error minting NFT:', error);
            }
        };
    }

    // Initialize refresh button
    const refreshButton = document.getElementById('refreshNFTs');
    if (refreshButton) {
        refreshButton.onclick = async () => {
            try {
                refreshButton.disabled = true;
                refreshButton.innerHTML = '<span>🔄</span> Refreshing...';
                await loadUserNFTs();
                refreshButton.innerHTML = '<span>🔄</span> Refresh';
            } catch (error) {
                console.error('Error refreshing NFTs:', error);
                showError('Failed to refresh NFTs', ErrorTypes.CONTRACT);
            } finally {
                refreshButton.disabled = false;
            }
        };
    }
});

// Listen for account changes
if (window.ethereum) {
    window.ethereum.on('accountsChanged', () => {
        updateAuthorizedFrontendButton();
    });
} 