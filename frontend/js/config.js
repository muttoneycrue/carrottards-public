// Environment configuration
export const config = {
    // Network configuration
    network: {
        chainId: '0x18c6', // 6342 in hex
        chainName: 'MEGA Testnet',
        nativeCurrency: {
            name: 'MEGA Testnet Ether',
            symbol: 'ETH',
            decimals: 18
        },
        rpcUrls: ['https://carrot.megaeth.com/rpc'],
        blockExplorerUrls: ['https://megaexplorer.xyz']
    },
    
    // Contract configuration
    contract: {
        address: '0x8C2d94D33B6078aD6061883b02a3616127E7BF97'
    },
    
    // IPFS configuration
    ipfs: {
        gateway: 'https://gateway.pinata.cloud/ipfs/',
        apiEndpoint: '/api/upload'  // Updated to point to the correct endpoint
    }
}; 