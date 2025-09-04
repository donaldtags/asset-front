'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus } from 'lucide-react';

export default function CategoriesPage() {
    const [categories, setCategories] = useState<any[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState<any | null>(null);
    const [formData, setFormData] = useState({ name: '', description: '' });

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const res = await axios.get('http://localhost:8080/api/categories');
            setCategories(res.data);
        } catch (err) {
            console.error('Failed to load categories', err);
        }
    };

    const handleInputChange = (e: any) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const openEditModal = (category: any) => {
        setEditingCategory(category);
        setFormData({ name: category.name || '', description: category.description || '' });
        setShowModal(true);
    };

    const handleSave = async () => {
        try {
            if (editingCategory) {
                await axios.put(`http://localhost:8080/api/categories/${editingCategory.id}`, formData);
            } else {
                await axios.post('http://localhost:8080/api/categories', formData);
            }
            setShowModal(false);
            setEditingCategory(null);
            setFormData({ name: '', description: '' });
            fetchCategories();
        } catch (err) {
            console.error('Failed to save category:', err);
        }
    };

    const handleDelete = async (id: number) => {
        if (confirm('Are you sure you want to delete this category?')) {
            try {
                await axios.delete(`http://localhost:8080/api/categories/${id}`);
                fetchCategories();
            } catch (err) {
                console.error('Failed to delete category:', err);
            }
        }
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Categories</h1>
                <button
                    onClick={() => {
                        setShowModal(true);
                        setEditingCategory(null);
                        setFormData({ name: '', description: '' });
                    }}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex items-center"
                >
                    <Plus size={16} className="mr-2" />
                    Add Category
                </button>
            </div>

            <div className="overflow-x-auto border rounded">
                <table className="w-full border-collapse border border-gray-300">
                    <thead className="bg-gray-100">
                    <tr>
                        <th className="border p-3 text-left">Name</th>
                        <th className="border p-3 text-left">Description</th>
                        <th className="border p-3 text-center">Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {categories.map((cat) => (
                        <tr key={cat.id} className="hover:bg-gray-50">
                            <td className="border p-3">{cat.name}</td>
                            <td className="border p-3">{cat.description || '-'}</td>
                            <td className="border p-3 text-center space-x-2">
                                <button
                                    className="text-blue-600 hover:text-blue-900"
                                    onClick={() => openEditModal(cat)}
                                >
                                    Edit
                                </button>
                                <button
                                    className="text-red-600 hover:text-red-800"
                                    onClick={() => handleDelete(cat.id)}
                                >
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                    {categories.length === 0 && (
                        <tr>
                            <td colSpan={3} className="text-center text-gray-500 p-4">
                                No categories found.
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center p-4">
                    <div className="bg-white p-6 rounded-lg max-w-md w-full">
                        <h2 className="text-xl font-bold mb-4">
                            {editingCategory ? 'Edit Category' : 'Add Category'}
                        </h2>
                        <div className="space-y-4">
                            <input
                                type="text"
                                name="name"
                                placeholder="Category Name"
                                value={formData.name}
                                onChange={handleInputChange}
                                className="w-full border p-2 rounded"
                            />
                            <textarea
                                name="description"
                                placeholder="Description (optional)"
                                value={formData.description}
                                onChange={handleInputChange}
                                className="w-full border p-2 rounded"
                            />
                        </div>
                        <div className="flex justify-end mt-6 space-x-2">
                            <button
                                onClick={() => {
                                    setShowModal(false);
                                    setEditingCategory(null);
                                    setFormData({ name: '', description: '' });
                                }}
                                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                            >
                                Save
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
