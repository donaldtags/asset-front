'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';

export default function AssetFormModal({ asset, onClose, onSaved }: any) {
    const [formData, setFormData] = useState({
        name: '',
        assetTag: '',
        modelNumber: '',
        manufacturer: '',
        description: '',
    });

    useEffect(() => {
        if (asset) {
            setFormData({
                name: asset.name || '',
                assetTag: asset.assetTag || '',
                modelNumber: asset.modelNumber || '',
                manufacturer: asset.manufacturer || '',
                description: asset.description || '',
            });
        }
    }, [asset]);

    const handleChange = (e: any) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        try {
            if (asset?.id) {
                await axios.put(`/api/assets/${asset.id}`, formData);
            } else {
                await axios.post('/api/assets', formData);
            }
            onSaved();
            onClose();
        } catch (error) {
            console.error('Error saving asset:', error);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
            <div className="bg-white p-6 rounded-lg shadow-md w-[90%] max-w-xl">
                <h2 className="text-xl font-semibold mb-4">{asset ? 'Edit Asset' : 'Add Asset'}</h2>
                <div className="space-y-4">
                    <input
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Asset Name"
                        className="w-full p-2 border rounded"
                    />
                    <input
                        name="assetTag"
                        value={formData.assetTag}
                        onChange={handleChange}
                        placeholder="Asset Tag"
                        className="w-full p-2 border rounded"
                    />
                    <input
                        name="modelNumber"
                        value={formData.modelNumber}
                        onChange={handleChange}
                        placeholder="Model Number"
                        className="w-full p-2 border rounded"
                    />
                    <input
                        name="manufacturer"
                        value={formData.manufacturer}
                        onChange={handleChange}
                        placeholder="Manufacturer"
                        className="w-full p-2 border rounded"
                    />
                    <input
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Description"
                        className="w-full p-2 border rounded"
                    />

                    <div className="flex justify-end gap-2 mt-4">
                        <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300">
                            Cancel
                        </button>
                        <button
                            onClick={handleSubmit}
                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                        >
                            {asset ? 'Update' : 'Save'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
