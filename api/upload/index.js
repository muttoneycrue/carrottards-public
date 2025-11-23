const pinataSDK = require('@pinata/sdk');
const { Readable } = require('stream');

// Initialize Pinata
const pinata = new pinataSDK(
    process.env.PINATA_API_KEY,
    process.env.PINATA_SECRET_KEY
);

// Verify Pinata credentials
async function verifyPinataCredentials() {
    try {
        const result = await pinata.testAuthentication();
        console.log('Pinata authentication test:', result);
        return result.authenticated;
    } catch (error) {
        console.error('Pinata authentication failed:', error);
        return false;
    }
}

// CORS headers
const corsHeaders = {
    'Access-Control-Allow-Credentials': true,
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,OPTIONS,POST',
    'Access-Control-Allow-Headers': 'Content-Type'
};

// Handle metadata upload
async function uploadMetadata(metadata) {
    try {
        console.log('Uploading metadata to Pinata...');
        const result = await pinata.pinJSONToIPFS(metadata);
        console.log('Metadata uploaded successfully:', result.IpfsHash);
        return `ipfs://${result.IpfsHash}`;
    } catch (error) {
        console.error('Error uploading metadata:', error);
        throw new Error(`Failed to upload metadata: ${error.message}`);
    }
}

// Handle image upload
async function uploadImage(imageData) {
    try {
        console.log('Processing image for upload...');
        
        // Verify Pinata credentials first
        const isAuthenticated = await verifyPinataCredentials();
        if (!isAuthenticated) {
            throw new Error('Pinata authentication failed. Please check API keys.');
        }

        // Convert base64 to buffer
        let buffer;
        try {
            if (typeof imageData === 'string') {
                // Ensure we have clean base64 data
                const base64Data = imageData.trim();
                if (!base64Data.match(/^[A-Za-z0-9+/=]+$/)) {
                    throw new Error('Invalid base64 data format');
                }
                buffer = Buffer.from(base64Data, 'base64');
            } else if (Buffer.isBuffer(imageData)) {
                buffer = imageData;
            } else {
                throw new Error('Invalid image data format');
            }
        } catch (error) {
            console.error('Error processing image data:', error);
            throw new Error(`Failed to process image data: ${error.message}`);
        }

        console.log('Buffer size:', buffer.length, 'bytes');
        if (buffer.length === 0) {
            throw new Error('Empty image data received');
        }

        // Verify it's a valid JPEG
        if (buffer[0] !== 0xFF || buffer[1] !== 0xD8) {
            throw new Error('Invalid JPEG data');
        }

        // Create a readable stream from the buffer
        const stream = new Readable();
        stream.push(buffer);
        stream.push(null);

        console.log('Uploading image to Pinata...');
        const result = await pinata.pinFileToIPFS(stream, {
            pinataMetadata: {
                name: 'nft-image.jpg',
                keyvalues: {
                    type: 'nft-image',
                    timestamp: Date.now().toString()
                }
            },
            pinataOptions: {
                cidVersion: 0
            }
        });

        if (!result.IpfsHash) {
            throw new Error('No IPFS hash in response');
        }

        console.log('Image uploaded successfully:', result.IpfsHash);
        return `ipfs://${result.IpfsHash}`;
    } catch (error) {
        console.error('Detailed error in uploadImage:', {
            message: error.message,
            stack: error.stack,
            name: error.name,
            authenticated: await verifyPinataCredentials()
        });
        throw new Error(`Failed to upload image: ${error.message}`);
    }
}

// Export the serverless function
module.exports = async (req, res) => {
    // Set CORS headers
    Object.entries(corsHeaders).forEach(([key, value]) => {
        res.setHeader(key, value);
    });

    // Handle preflight request
    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    try {
        // Validate request method
        if (req.method !== 'POST') {
            throw new Error('Method not allowed');
        }

        // Log request details
        console.log('Received request:', {
            method: req.method,
            contentType: req.headers['content-type'],
            bodyType: typeof req.body,
            hasType: !!req.body.type,
            hasData: !!req.body.data,
            dataLength: req.body.data ? req.body.data.length : 0
        });

        // Validate request body
        const { type, data } = req.body;
        if (!type || !data) {
            throw new Error('Missing required fields: type and data');
        }

        // Process upload based on type
        let uri;
        if (type === 'metadata') {
            uri = await uploadMetadata(data);
        } else if (type === 'image') {
            uri = await uploadImage(data);
        } else {
            throw new Error('Invalid upload type');
        }

        // Send success response
        res.status(200).json({ 
            success: true,
            uri 
        });

    } catch (error) {
        console.error('Server error details:', {
            message: error.message,
            stack: error.stack,
            name: error.name,
            authenticated: await verifyPinataCredentials()
        });
        res.status(error.message === 'Method not allowed' ? 405 : 500).json({ 
            success: false,
            error: error.message
        });
    }
}; 