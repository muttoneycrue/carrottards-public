const fetch = require('node-fetch');

module.exports = async (req, res) => {
    // Only allow POST requests
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const response = await fetch('https://api.pinata.cloud/pinning/pinJSONToIPFS', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'pinata_api_key': process.env.PINATA_API_KEY,
                'pinata_secret_api_key': process.env.PINATA_SECRET_KEY
            },
            body: JSON.stringify(req.body)
        });

        const data = await response.json();
        if (data.IpfsHash) {
            res.json({ uri: `ipfs://${data.IpfsHash}` });
        } else {
            throw new Error('Failed to upload metadata to Pinata');
        }
    } catch (error) {
        console.error('Error uploading metadata:', error);
        res.status(500).json({ error: error.message });
    }
}; 