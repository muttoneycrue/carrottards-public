import { config } from './config.js';

// Pinata gateway URL
const PINATA_GATEWAY = 'https://gateway.pinata.cloud/ipfs/';

// Function to make API calls with retry logic
async function makeApiCall(endpoint, data, retries = 3) {
    for (let i = 0; i < retries; i++) {
        try {
            console.log(`Making API call to ${endpoint} (attempt ${i + 1}/${retries})...`);
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'API call failed');
            }

            const result = await response.json();
            if (!result.success) {
                throw new Error(result.error || 'API call failed');
            }

            console.log('API call successful:', result);
            return result;
        } catch (error) {
            console.error(`API call failed (attempt ${i + 1}/${retries}):`, error);
            if (i === retries - 1) throw error;
            // Wait before retrying (exponential backoff)
            await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
        }
    }
}

// Function to upload JSON metadata to Pinata
async function uploadMetadataToPinata(metadata) {
    try {
        const result = await makeApiCall(config.ipfs.apiEndpoint, {
            type: 'metadata',
            data: metadata
        });
        return result.uri;
    } catch (error) {
        console.error('Error uploading metadata:', error);
        throw error;
    }
}

// Function to upload image to Pinata
async function uploadImageToPinata(imageBlob) {
    try {
        // Convert blob to base64
        const reader = new FileReader();
        const base64Promise = new Promise((resolve, reject) => {
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
        });
        reader.readAsDataURL(imageBlob);
        const base64Data = await base64Promise;

        const result = await makeApiCall(config.ipfs.apiEndpoint, {
            type: 'image',
            data: base64Data
        });
        return result.uri;
    } catch (error) {
        console.error('Error uploading image:', error);
        throw error;
    }
}

// Function to generate and upload NFT metadata
async function generateAndUploadNFTMetadata(tokenId, card1, card2, imageUri, twist) {
    const metadata = {
        name: `CarrotTards Reading${tokenId > 0 ? ` #${tokenId}` : ''}`,
        description: "A mystical reading from the CarrotTards oracle",
        image: imageUri,
        attributes: [
            {
                trait_type: "Card 1",
                value: card1
            },
            {
                trait_type: "Card 2",
                value: card2
            },
            {
                trait_type: "Twist",
                value: twist
            }
        ]
    };

    const uri = await uploadMetadataToPinata(metadata);
    // Ensure the URI is in the correct IPFS format
    if (!uri.startsWith('ipfs://')) {
        // Extract the CID from the Pinata gateway URL
        const cid = uri.replace(config.ipfs.gateway, '');
        return `ipfs://${cid}`;
    }
    return uri;
}

// Function to create and upload NFT image
async function createAndUploadNFTImage(card1, card2, twist) {
    try {
        console.log('Starting createAndUploadNFTImage...');
        
        // Create a canvas element
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Set canvas size to match placard resolution
        canvas.width = 1024;
        canvas.height = 1536;
        
        // Load the placard template
        const placardImg = new Image();
        placardImg.crossOrigin = 'anonymous';
        
        // Create a promise to handle image loading
        const imageLoadPromise = new Promise((resolve, reject) => {
            placardImg.onload = () => {
                console.log('Placard image loaded successfully');
                resolve();
            };
            placardImg.onerror = (error) => {
                console.error('Error loading placard image:', error);
                reject(new Error('Failed to load placard image'));
            };
        });
        
        // Set the image source
        const placardPath = '/assets/cards/reading placard.jpg';
        console.log('Loading placard image from:', placardPath);
        placardImg.src = placardPath;
        
        // Wait for the image to load
        await imageLoadPromise;
        
        // Draw the placard
        ctx.drawImage(placardImg, 0, 0, canvas.width, canvas.height);
        console.log('Placard drawn to canvas');
        
        // Reading area coordinates (in pixels)
        const readingArea = {
            left: 192,
            right: 827,
            top: 829,
            bottom: 1264
        };
        
        // Set text styles
        ctx.fillStyle = '#4A2C2A';
        ctx.font = 'bold 36px Almendra';
        ctx.textAlign = 'center';
        
        // Calculate center X within reading area
        const centerX = (readingArea.left + readingArea.right) / 2;
        
        // Draw the reading text
        ctx.fillText(card1, centerX, readingArea.top + 50);
        ctx.fillText('to', centerX, readingArea.top + 100);
        ctx.fillText(card2, centerX, readingArea.top + 150);
        
        // Set text styles for twist
        ctx.font = 'bold 32px Almendra';
        
        // Split twist into multiple lines if it's too long
        const maxWidth = readingArea.right - readingArea.left - 40; // Leave 20px padding on each side
        const words = twist.split(' ');
        let line = '';
        let lines = [];
        
        for (let word of words) {
            const testLine = line + word + ' ';
            const metrics = ctx.measureText(testLine);
            if (metrics.width > maxWidth && line !== '') {
                lines.push(line);
                line = word + ' ';
            } else {
                line = testLine;
            }
        }
        lines.push(line);
        
        // Draw each line of the twist
        lines.forEach((line, index) => {
            ctx.fillText(line.trim(), centerX, readingArea.top + 250 + (index * 40));
        });
        
        console.log('Text drawn to canvas:', { card1, card2, twist });
        
        // Convert canvas to blob
        const blob = await new Promise((resolve, reject) => {
            canvas.toBlob((blob) => {
                if (blob) {
                    console.log('Canvas converted to blob successfully');
                    resolve(blob);
                } else {
                    reject(new Error('Failed to convert canvas to blob'));
                }
            }, 'image/jpeg', 0.95);
        });
        
        // Create FormData for the upload
        const formData = new FormData();
        formData.append('file', blob, 'nft-image.jpg');
        
        // Upload to our API endpoint
        console.log('Uploading image through API...');
        const response = await fetch('/api/upload', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                type: 'image',
                data: await blobToBase64(blob)
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`Failed to upload image: ${errorData.error || response.statusText}`);
        }
        
        const data = await response.json();
        console.log('Image uploaded successfully:', data);
        
        // Ensure the URI is in the correct IPFS format
        let imageUri = data.uri;
        if (!imageUri.startsWith('ipfs://')) {
            imageUri = `ipfs://${data.uri}`;
        }
        console.log('Final image URI:', imageUri);
        return imageUri;
    } catch (error) {
        console.error('Error in createAndUploadNFTImage:', error);
        throw error;
    }
}

// Helper function to convert blob to base64
function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            // Get the base64 string without the data URL prefix
            const base64 = reader.result.split(',')[1];
            resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}

// Function to upload placard template to IPFS
async function uploadPlacardTemplate() {
    try {
        // Fetch the placard template image
        const imageResponse = await fetch('assets/cards/reading placard.jpg');
        const blob = await imageResponse.blob();
        
        // Convert blob to base64
        const reader = new FileReader();
        const base64Promise = new Promise((resolve, reject) => {
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
        });
        reader.readAsDataURL(blob);
        const base64Data = await base64Promise;
        
        // Upload to our API endpoint
        const response = await fetch('/api/upload', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                type: 'image',
                data: base64Data.split(',')[1] // Remove the data URL prefix
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`Failed to upload placard template: ${errorData.error || response.statusText}`);
        }
        
        const data = await response.json();
        console.log('Placard template uploaded:', data);
        return data.uri;
    } catch (error) {
        console.error('Error uploading placard template:', error);
        throw error;
    }
}

// Export functions
export {
    generateAndUploadNFTMetadata,
    createAndUploadNFTImage,
    uploadPlacardTemplate,
    PINATA_GATEWAY
}; 