/*
'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'
import { MoreHorizontal, X } from 'lucide-react'

interface Asset {
    id: number
    asset_tag: string
    name: string
    model_number: string
    manufacturer: string
    purchase_date: string
    warranty_months: number
    last_audit_date: string
    checkin_counter: number
    image_url?: string
    status?: { id: number; name: string }
    category?: { id: number; name: string }
    location?: { id: number; name: string }
    assigned_to?: { id: number; name: string }
}

export default function AssetPage() {
    const [assets, setAssets] = useState<Asset[]>([])
    const [filtered, setFiltered] = useState<Asset[]>([])
    const [query, setQuery] = useState('')
    const [currentPage, setCurrentPage] = useState(1)
    const [itemsPerPage] = useState(10)
    const [showModal, setShowModal] = useState(false)
    const [isEditing, setIsEditing] = useState(false)
    const [editingAssetId, setEditingAssetId] = useState<number | null>(null)
    const [actionMenuOpenId, setActionMenuOpenId] = useState<number | null>(null)
    const [image, setImage] = useState<File | null>(null)
    const [formData, setFormData] = useState({
        asset_tag: '',
        name: '',
        model_number: '',
        manufacturer: '',
        purchase_date: '',
        warranty_months: '',
        last_audit_date: '',
        checkin_counter: '',
    })

    useEffect(() => {
        fetchAssets()
    }, [])

    const fetchAssets = async () => {
        try {
            const res = await axios.get('http://localhost:8080/api/assets')
            setAssets(res.data)
            setFiltered(res.data)
        } catch (error) {
            console.error('Failed to fetch assets:', error)
        }
    }

    const handleFilter = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value.toLowerCase()
        setQuery(val)
        const filteredList = assets.filter(asset =>
            Object.values(asset).some(field => {
                if (typeof field === 'string') return field.toLowerCase().includes(val)
                if (typeof field === 'object' && field !== null) return Object.values(field).some(sub => typeof sub === 'string' && sub.toLowerCase().includes(val))
                return false
            })
        )
        setFiltered(filteredList)
        setCurrentPage(1)
    }

    const startIdx = (currentPage - 1) * itemsPerPage
    const paginatedAssets = filtered.slice(startIdx, startIdx + itemsPerPage)
    const totalPages = Math.ceil(filtered.length / itemsPerPage)

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setImage(e.target.files[0])
        }
    }

    const handleAddAsset = async () => {
        try {
            const payload = new FormData()
            Object.entries(formData).forEach(([key, val]) => payload.append(key, val))
            if (image) payload.append('image', image)

            if (isEditing && editingAssetId !== null) {
                await axios.put(`http://localhost:8080/api/assets/${editingAssetId}`, payload)
            } else {
                await axios.post('http://localhost:8080/api/assets', payload)
            }
            fetchAssets()
            setShowModal(false)
            resetForm()
        } catch (err) {
            console.error('Add/Edit asset failed:', err)
        }
    }

    const handleDelete = async (id: number) => {
        try {
            await axios.delete(`http://localhost:8080/api/assets/${id}`)
            fetchAssets()
        } catch (err) {
            console.error('Delete asset failed:', err)
        }
    }

    const openEditModal = (asset: Asset) => {
        if (!asset) return
        setFormData({
            asset_tag: asset.asset_tag || '',
            name: asset.name || '',
            model_number: asset.model_number || '',
            manufacturer: asset.manufacturer || '',
            purchase_date: asset.purchase_date || '',
            warranty_months: asset.warranty_months?.toString() || '',
            last_audit_date: asset.last_audit_date || '',
            checkin_counter: asset.checkin_counter?.toString() || '',
        })
        setEditingAssetId(asset.id)
        setIsEditing(true)
        setShowModal(true)
    }

    const resetForm = () => {
        setFormData({
            asset_tag: '',
            name: '',
            model_number: '',
            manufacturer: '',
            purchase_date: '',
            warranty_months: '',
            last_audit_date: '',
            checkin_counter: '',
        })
        setIsEditing(false)
        setEditingAssetId(null)
        setImage(null)
    }

    return (
        <div className="p-6">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-2xl font-bold">Assets</h1>
                <div className="flex gap-2">
                    <input
                        type="text"
                        placeholder="Search..."
                        value={query}
                        onChange={handleFilter}
                        className="border p-2 rounded"
                    />
                    <button onClick={() => { setShowModal(true); setIsEditing(false); resetForm(); }} className="bg-blue-600 text-white px-4 py-2 rounded">
                        + Add Asset
                    </button>
                </div>
            </div>

            <table className="w-full table-auto border">
                <thead>
                <tr className="bg-gray-100 text-left">
                    <th className="p-2">Image</th>
                    <th className="p-2">Asset Tag</th>
                    <th className="p-2">Name</th>
                    <th className="p-2">Model #</th>
                    <th className="p-2">Status</th>
                    <th className="p-2">Location</th>
                    <th className="p-2">Assigned To</th>
                    <th className="p-2">Purchase Date</th>
                    <th className="p-2">Actions</th>
                </tr>
                </thead>
                <tbody>
                {paginatedAssets.map(asset => (
                    <tr key={asset.id} className="border-t">
                        <td className="p-2">
                            {asset.image_url ? <img src={asset.image_url} alt="Asset" className="w-12 h-12 object-cover rounded" /> : 'No Image'}
                        </td>
                        <td className="p-2">{asset.asset_tag}</td>
                        <td className="p-2">{asset.name}</td>
                        <td className="p-2">{asset.model_number}</td>
                        <td className="p-2">{asset.status?.name}</td>
                        <td className="p-2">{asset.location?.name}</td>
                        <td className="p-2">{asset.assigned_to?.name}</td>
                        <td className="p-2">{asset.purchase_date}</td>
                        <td className="p-2 relative">
                            <button onClick={() => setActionMenuOpenId(asset.id === actionMenuOpenId ? null : asset.id)}>
                                <MoreHorizontal />
                            </button>
                            {actionMenuOpenId === asset.id && (
                                <div className="absolute right-0 mt-2 bg-white border rounded shadow z-10">
                                    <button
                                        onClick={() => openEditModal(asset)}
                                        className="block px-4 py-2 hover:bg-gray-100 w-full text-left"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(asset.id)}
                                        className="block px-4 py-2 hover:bg-red-100 w-full text-left text-red-600"
                                    >
                                        Delete
                                    </button>
                                </div>
                            )}
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>

            <div className="flex justify-between items-center mt-4">
                <div>
                    Page {currentPage} of {totalPages}
                </div>
                <div className="space-x-2">
                    <button onClick={() => setCurrentPage(p => Math.max(p - 1, 1))} className="px-3 py-1 bg-gray-200 rounded">
                        Prev
                    </button>
                    <button onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))} className="px-3 py-1 bg-gray-200 rounded">
                        Next
                    </button>
                </div>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
                    <div className="bg-white w-full max-w-2xl rounded p-6 relative">
                        <button
                            onClick={() => {
                                setShowModal(false)
                                resetForm()
                            }}
                            className="absolute right-4 top-4 text-gray-600 hover:text-black"
                        >
                            <X />
                        </button>
                        <h2 className="text-xl font-bold mb-4">{isEditing ? 'Edit Asset' : 'Add Asset'}</h2>

                        <div className="grid grid-cols-2 gap-4">
                            <input name="asset_tag" value={formData.asset_tag} onChange={handleFormChange} placeholder="Asset Tag" className="border p-2 rounded" />
                            <input name="name" value={formData.name} onChange={handleFormChange} placeholder="Name" className="border p-2 rounded" />
                            <input name="model_number" value={formData.model_number} onChange={handleFormChange} placeholder="Model Number" className="border p-2 rounded" />
                            <input name="manufacturer" value={formData.manufacturer} onChange={handleFormChange} placeholder="Manufacturer" className="border p-2 rounded" />
                            <input type="date" name="purchase_date" value={formData.purchase_date} onChange={handleFormChange} className="border p-2 rounded" />
                            <input type="number" name="warranty_months" value={formData.warranty_months} onChange={handleFormChange} placeholder="Warranty Months" className="border p-2 rounded" />
                            <input type="date" name="last_audit_date" value={formData.last_audit_date} onChange={handleFormChange} className="border p-2 rounded" />
                            <input type="number" name="checkin_counter" value={formData.checkin_counter} onChange={handleFormChange} placeholder="Checkin Counter" className="border p-2 rounded" />
                            <input type="file" onChange={handleImageChange} className="border p-2 rounded col-span-2" />
                        </div>

                        <button onClick={handleAddAsset} className="mt-4 bg-blue-600 text-white px-4 py-2 rounded">
                            {isEditing ? 'Update Asset' : 'Add Asset'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}*/


'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'
import { Plus, MoreVertical, Edit, Trash } from 'lucide-react'
import { format } from 'date-fns'
import Image from 'next/image'

export default function AssetsPage() {
    const [assets, setAssets] = useState<any[]>([])
    const [categories, setCategories] = useState<any[]>([])
    const [locations, setLocations] = useState<any[]>([])
    const [statuses, setStatuses] = useState<any[]>([])
    const [users, setUsers] = useState<any[]>([])
    const [manufacturers, setManufacturers] = useState<any[]>([])
    const [models, setModels] = useState<any[]>([])

    const [showModal, setShowModal] = useState(false)
    const [editingAssetId, setEditingAssetId] = useState<number | null>(null)

    const [formData, setFormData] = useState<any>({})

    useEffect(() => {
        fetchAssets()
        fetchCategories()
        fetchLocations()
        fetchStatuses()
        fetchUsers()
        fetchManufacturers()
        fetchModels()
    }, [])

    const fetchAssets = async () => {
        const res = await axios.get('http://localhost:8080/api/assets')
        setAssets(res.data)
    }

    const fetchCategories = async () => {
        const res = await axios.get('http://localhost:8080/api/categories')
        setCategories(res.data)
    }

    const fetchLocations = async () => {
        const res = await axios.get('http://localhost:8080/api/locations')
        setLocations(res.data)
    }

    const fetchStatuses = async () => {
        const res = await axios.get('http://localhost:8080/api/statuses')
        setStatuses(res.data)
    }

    const fetchUsers = async () => {
        const res = await axios.get('http://localhost:8080/api/users')
        setUsers(res.data)
    }

    const fetchManufacturers = async () => {
        const res = await axios.get('http://localhost:8080/api/manufacturers')
        setManufacturers(res.data)
    }

    const fetchModels = async () => {
        const res = await axios.get('http://localhost:8080/api/models')
        setModels(res.data)
    }

    const handleInputChange = (e: any) => {
        const { name, value, files } = e.target
        if (files) {
            setFormData((prev: any) => ({ ...prev, [name]: files[0] }))
        } else {
            setFormData((prev: any) => ({ ...prev, [name]: value }))
        }
    }

    const handleSaveAsset = async () => {
        const payload = {
            ...formData,
            category: formData.categoryId ? { id: Number(formData.categoryId) } : null,
            location: formData.locationId ? { id: Number(formData.locationId) } : null,
            status: formData.statusId ? { id: Number(formData.statusId) } : null,
            assigned_to_user: formData.assignedToUserId ? { id: Number(formData.assignedToUserId) } : null,
            manufacturer: formData.manufacturerId ? { id: Number(formData.manufacturerId) } : null,
            model: formData.modelId ? { id: Number(formData.modelId) } : null,
        }

        try {
            if (editingAssetId) {
                await axios.put(`http://localhost:8080/api/assets/${editingAssetId}`, payload)
            } else {
                await axios.post('http://localhost:8080/api/assets', payload)
            }
            fetchAssets()
            setShowModal(false)
            setFormData({})
            setEditingAssetId(null)
        } catch (err) {
            console.error('Error saving asset:', err)
        }
    }

    const handleDelete = async (id: number) => {
        try {
            await axios.delete(`http://localhost:8080/api/assets/${id}`)
            fetchAssets()
        } catch (err) {
            console.error('Delete failed:', err)
        }
    }

    const handleEdit = (asset: any) => {
        setFormData({
            ...asset,
            categoryId: asset.category?.id || '',
            locationId: asset.location?.id || '',
            statusId: asset.status?.id || '',
            assignedToUserId: asset.assigned_to_user?.id || '',
            manufacturerId: asset.manufacturer?.id || '',
            modelId: asset.model?.id || '',
        })
        setEditingAssetId(asset.id)
        setShowModal(true)
    }

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Assets</h1>
                <button
                    onClick={() => {
                        setShowModal(true)
                        setFormData({})
                        setEditingAssetId(null)
                    }}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                    <Plus className="inline mr-2" size={16} /> Add Asset
                </button>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full border text-sm">
                    <thead className="bg-gray-100">
                    <tr>
                        <th className="border p-2">Asset Tag</th>
                        <th className="border p-2">Name</th>
                        <th className="border p-2">Category</th>
                        <th className="border p-2">Assigned To</th>
                        <th className="border p-2">Status</th>
                        <th className="border p-2">Location</th>
                        <th className="border p-2">Created At</th>
                        <th className="border p-2">Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {assets.map((asset) => (
                        <tr key={asset.id} className="hover:bg-gray-50">
                            <td className="border p-2">{asset.asset_tag}</td>
                            <td className="border p-2">{asset.name}</td>
                            <td className="border p-2">{asset.category?.name}</td>
                            <td className="border p-2">{asset.assigned_to_user?.first_name}</td>
                            <td className="border p-2">{asset.status?.name}</td>
                            <td className="border p-2">{asset.location?.name}</td>
                            <td className="border p-2">{asset.created_at ? format(new Date(asset.created_at), 'yyyy-MM-dd') : 'N/A'}</td>
                            <td className="border p-2 text-center space-x-2">
                                <button onClick={() => handleEdit(asset)} className="text-blue-600 hover:text-blue-800">
                                    <Edit size={16} />
                                </button>
                                <button onClick={() => handleDelete(asset.id)} className="text-red-600 hover:text-red-800">
                                    <Trash size={16} />
                                </button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center overflow-auto">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-3xl">
                        <h2 className="text-xl font-semibold mb-4">{editingAssetId ? 'Edit Asset' : 'Add Asset'}</h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input name="asset_tag" placeholder="Asset Tag" value={formData.asset_tag || ''} onChange={handleInputChange} className="border p-2" />
                            <input name="name" placeholder="Name" value={formData.name || ''} onChange={handleInputChange} className="border p-2" />
                            <input name="serial" placeholder="Serial Number" value={formData.serial || ''} onChange={handleInputChange} className="border p-2" />
                            <input name="model_number" placeholder="Model Number" value={formData.model_number || ''} onChange={handleInputChange} className="border p-2" />
                            <select name="manufacturerId" value={formData.manufacturerId || ''} onChange={handleInputChange} className="border p-2">
                                <option value="">Select Manufacturer</option>
                                {manufacturers.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                            </select>
                            <select name="modelId" value={formData.modelId || ''} onChange={handleInputChange} className="border p-2">
                                <option value="">Select Model</option>
                                {models.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                            </select>
                            <select name="categoryId" value={formData.categoryId || ''} onChange={handleInputChange} className="border p-2">
                                <option value="">Select Category</option>
                                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                            <select name="statusId" value={formData.statusId || ''} onChange={handleInputChange} className="border p-2">
                                <option value="">Select Status</option>
                                {statuses.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                            <select name="locationId" value={formData.locationId || ''} onChange={handleInputChange} className="border p-2">
                                <option value="">Select Location</option>
                                {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                            </select>
                            <select name="assignedToUserId" value={formData.assignedToUserId || ''} onChange={handleInputChange} className="border p-2">
                                <option value="">Assign To</option>
                                {users.map(u => <option key={u.id} value={u.id}>{u.first_name} {u.last_name}</option>)}
                            </select>
                            <input type="date" name="purchase_date" value={formData.purchase_date || ''} onChange={handleInputChange} className="border p-2" />
                            <input type="number" name="warranty_months" placeholder="Warranty (Months)" value={formData.warranty_months || ''} onChange={handleInputChange} className="border p-2" />
                            <input type="text" name="order_number" placeholder="Order Number" value={formData.order_number || ''} onChange={handleInputChange} className="border p-2" />
                            <input type="number" name="purchase_cost" placeholder="Purchase Cost" value={formData.purchase_cost || ''} onChange={handleInputChange} className="border p-2" />
                            <input type="date" name="expected_checkin_date" value={formData.expected_checkin_date || ''} onChange={handleInputChange} className="border p-2" />
                            <textarea name="notes" placeholder="Notes" value={formData.notes || ''} onChange={handleInputChange} className="border p-2 md:col-span-2" />
                        </div>

                        <div className="flex justify-end gap-2 mt-6">
                            <button onClick={() => setShowModal(false)} className="px-4 py-2 bg-gray-200 rounded">Cancel</button>
                            <button onClick={handleSaveAsset} className="px-4 py-2 bg-blue-600 text-white rounded">{editingAssetId ? 'Update' : 'Save'} Asset</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}