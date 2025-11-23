import React, { useState } from 'react';

const UploadForm = ({ onUploadComplete }) => {
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile && selectedFile.type.startsWith('image/')) {
            setFile(selectedFile);
            setError(null);
        } else {
            setError('Please select a valid image file');
            setFile(null);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) {
            setError('Please select a file first');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            // Convert file to base64
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = async () => {
                const base64Data = reader.result.split(',')[1];
                
                // Upload image to IPFS
                const imageResponse = await fetch('/api/upload-image', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        file: {
                            name: file.name,
                            type: file.type,
                            data: base64Data
                        }
                    })
                });

                if (!imageResponse.ok) {
                    throw new Error('Failed to upload image');
                }

                const { uri: imageUri } = await imageResponse.json();

                // Create and upload metadata
                const metadata = {
                    name: file.name,
                    description: "A Carrot Tard NFT",
                    image: imageUri,
                    attributes: [
                        {
                            trait_type: "Rarity",
                            value: "Common"
                        }
                    ]
                };

                const metadataResponse = await fetch('/api/upload-metadata', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ metadata })
                });

                if (!metadataResponse.ok) {
                    throw new Error('Failed to upload metadata');
                }

                const { uri: metadataUri } = await metadataResponse.json();
                onUploadComplete(metadataUri);
            };
        } catch (err) {
            console.error('Upload error:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="upload-form">
            <div className="form-group">
                <label htmlFor="file">Select Image:</label>
                <input
                    type="file"
                    id="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    disabled={loading}
                />
            </div>
            {error && <div className="error">{error}</div>}
            <button type="submit" disabled={loading || !file}>
                {loading ? 'Uploading...' : 'Upload'}
            </button>
        </form>
    );
};

export default UploadForm; 