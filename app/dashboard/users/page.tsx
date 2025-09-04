'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, MoreVertical } from 'lucide-react';

export default function UsersPage() {
    const [users, setUsers] = useState<any[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState<any | null>(null);
    const [formData, setFormData] = useState<any>({});

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await axios.get('http://localhost:8080/api/users');
            console.log('Users API response:', res.data); // Debug: check the actual data
            setUsers(res.data);
        } catch (error) {
            console.error('Failed to fetch users:', error);
        }
    };

    const handleInputChange = (e: any) => {
        const { name, value, type, checked } = e.target;
        // For checkbox or boolean inputs
        const val = type === 'checkbox' ? checked : value;
        setFormData((prev: any) => ({ ...prev, [name]: val }));
    };

    const openEditModal = (user: any) => {
        setEditingUser(user);
        setFormData(user);
        setShowModal(true);
    };

    const handleSaveUser = async () => {
        try {
            if (editingUser) {
                await axios.put(`http://localhost:8080/api/users/${editingUser.id}`, formData);
            } else {
                await axios.post('http://localhost:8080/api/users', formData);
            }
            setShowModal(false);
            setFormData({});
            setEditingUser(null);
            fetchUsers();
        } catch (err) {
            console.error('Error saving user:', err);
        }
    };

    const handleDeleteUser = async (id: number) => {
        if (confirm('Are you sure you want to delete this user?')) {
            try {
                await axios.delete(`http://localhost:8080/api/users/${id}`);
                fetchUsers();
            } catch (err) {
                console.error('Error deleting user:', err);
            }
        }
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Users</h1>
                <button
                    onClick={() => {
                        setShowModal(true);
                        setFormData({});
                        setEditingUser(null);
                    }}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex items-center"
                >
                    <Plus className="inline mr-2" size={16} /> Add User
                </button>
            </div>

            <div className="overflow-x-auto border rounded">
                <table className="w-full border-collapse border border-gray-300">
                    <thead className="bg-gray-100">
                    <tr>
                        <th className="border p-3 text-left">First Name</th>
                        <th className="border p-3 text-left">Last Name</th>
                        <th className="border p-3 text-left">Email</th>
                        <th className="border p-3 text-left">Title</th>
                        <th className="border p-3 text-left">Company</th>
                        <th className="border p-3 text-left">Phone</th>
                        <th className="border p-3 text-left">Activated</th>
                        <th className="border p-3 text-center">Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {users.map((user) => (
                        <tr key={user.id} className="hover:bg-gray-50">
                            <td className="border p-3">{user.first_name ?? '-'}</td>
                            <td className="border p-3">{user.last_name ?? '-'}</td>
                            <td className="border p-3">{user.email ?? '-'}</td>
                            <td className="border p-3">{user.title ?? '-'}</td>
                            <td className="border p-3">{user.company ?? '-'}</td>
                            <td className="border p-3">{user.phone ?? '-'}</td>
                            <td className="border p-3">{user.activated ? 'Yes' : 'No'}</td>
                            <td className="border p-3 text-center space-x-2">
                                <button
                                    className="text-blue-600 hover:text-blue-900"
                                    onClick={() => openEditModal(user)}
                                    title="Edit User"
                                >
                                    Edit
                                </button>
                                <button
                                    className="text-red-600 hover:text-red-800"
                                    onClick={() => handleDeleteUser(user.id)}
                                    title="Delete User"
                                >
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                    {users.length === 0 && (
                        <tr>
                            <td colSpan={8} className="text-center p-4 text-gray-500">
                                No users found.
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center overflow-auto p-4">
                    <div className="bg-white p-6 rounded w-full max-w-3xl max-h-[90vh] overflow-y-auto">
                        <h2 className="text-xl font-bold mb-4">{editingUser ? 'Edit User' : 'Add User'}</h2>
                        <div className="grid grid-cols-2 gap-4">
                            <input
                                name="first_name"
                                placeholder="First Name"
                                value={formData.first_name || ''}
                                onChange={handleInputChange}
                                className="border p-2 rounded"
                            />
                            <input
                                name="last_name"
                                placeholder="Last Name"
                                value={formData.last_name || ''}
                                onChange={handleInputChange}
                                className="border p-2 rounded"
                            />
                            <input
                                name="email"
                                placeholder="Email"
                                type="email"
                                value={formData.email || ''}
                                onChange={handleInputChange}
                                className="border p-2 rounded"
                            />
                            <input
                                name="title"
                                placeholder="Title"
                                value={formData.title || ''}
                                onChange={handleInputChange}
                                className="border p-2 rounded"
                            />
                            <input
                                name="company"
                                placeholder="Company"
                                value={formData.company || ''}
                                onChange={handleInputChange}
                                className="border p-2 rounded"
                            />
                            <input
                                name="phone"
                                placeholder="Phone"
                                value={formData.phone || ''}
                                onChange={handleInputChange}
                                className="border p-2 rounded"
                            />

                            <select
                                name="activated"
                                value={formData.activated === undefined ? true : formData.activated.toString()}
                                onChange={handleInputChange}
                                className="border p-2 rounded"
                            >
                                <option value="true">Activated</option>
                                <option value="false">Not Activated</option>
                            </select>

                            <input
                                name="password"
                                type="password"
                                placeholder={editingUser ? 'New Password (optional)' : 'Password'}
                                value={formData.password || ''}
                                onChange={handleInputChange}
                                className="border p-2 rounded"
                            />
                        </div>
                        <div className="flex justify-end mt-6 space-x-2">
                            <button
                                onClick={() => {
                                    setShowModal(false);
                                    setFormData({});
                                    setEditingUser(null);
                                }}
                                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSaveUser}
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
