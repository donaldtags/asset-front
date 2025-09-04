'use client';

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Pencil, Trash2 } from 'lucide-react';

export default function DepartmentsPage() {
    const [departments, setDepartments] = useState([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [name, setName] = useState('');
    const [location, setLocation] = useState('');

    const fetchDepartments = async () => {
        try {
            const response = await axios.get('/api/departments');
            setDepartments(response.data);
        } catch (error) {
            console.error('Error fetching departments:', error);
        }
    };

    const handleDelete = async (id: number) => {
        try {
            await axios.delete(`/api/departments/${id}`);
            fetchDepartments();
        } catch (error) {
            console.error('Delete failed:', error);
        }
    };

    const handleSave = async () => {
        try {
            await axios.post('/api/departments', { name, location });
            fetchDepartments();
            setModalOpen(false);
            setName('');
            setLocation('');
        } catch (error) {
            console.error('Failed to save department:', error);
        }
    };

    useEffect(() => {
        fetchDepartments();
    }, []);

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-2xl font-bold">Departments</h1>
                <button
                    onClick={() => setModalOpen(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
                >
                    Add Department
                </button>
            </div>

            <div className="overflow-x-auto border rounded">
                <table className="min-w-full text-sm text-left">
                    <thead className="bg-gray-100 border-b">
                    <tr>
                        <th className="p-3">Name</th>
                        <th className="p-3">Location</th>
                        <th className="p-3">Created At</th>
                        <th className="p-3 text-center">Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {departments.map((dept: any) => (
                        <tr key={dept.id} className="border-b hover:bg-gray-50">
                            <td className="p-3">{dept.name}</td>
                            <td className="p-3">{dept.location}</td>
                            <td className="p-3">
                                {dept.created_at
                                    ? new Date(dept.created_at).toLocaleDateString()
                                    : '-'}
                            </td>
                            <td className="p-3 text-center">
                                <div className="flex justify-center gap-2">
                                    <button className="text-blue-600 hover:text-blue-800">
                                        <Pencil size={16} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(dept.id)}
                                        className="text-red-600 hover:text-red-800"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {/* Modal */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30">
                    <div className="bg-white rounded shadow-lg p-6 w-full max-w-md">
                        <h2 className="text-xl font-semibold mb-4">Add Department</h2>

                        <div className="mb-4">
                            <label className="block mb-1 font-medium">Department Name</label>
                            <input
                                type="text"
                                className="w-full border p-2 rounded"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>

                        <div className="mb-4">
                            <label className="block mb-1 font-medium">Location</label>
                            <input
                                type="text"
                                className="w-full border p-2 rounded"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                            />
                        </div>

                        <div className="flex justify-end gap-2">
                            <button
                                onClick={() => setModalOpen(false)}
                                className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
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
