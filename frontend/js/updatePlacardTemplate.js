import { uploadPlacardTemplate } from './pinata.js';
import { connectToMegaEth, updatePlacardTemplateURI } from './contract.js';

async function updatePlacardTemplate() {
    try {
        // Connect to wallet
        console.log('Connecting to wallet...');
        const connected = await connectToMegaEth();
        if (!connected) {
            throw new Error('Failed to connect to wallet');
        }

        // Upload placard template to IPFS
        console.log('Uploading placard template to IPFS...');
        const ipfsUri = await uploadPlacardTemplate();
        console.log('Placard template uploaded:', ipfsUri);

        // Update contract with new URI
        console.log('Updating contract with new placard template URI...');
        await updatePlacardTemplateURI(ipfsUri);
        console.log('Contract updated successfully!');

        return true;
    } catch (error) {
        console.error('Error updating placard template:', error);
        throw error;
    }
}

// Run the update if this script is executed directly
if (typeof window !== 'undefined') {
    window.updatePlacardTemplate = updatePlacardTemplate;
}

export { updatePlacardTemplate }; 