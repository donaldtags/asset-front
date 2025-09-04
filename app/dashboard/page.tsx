/*
'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'

interface DashboardStats {
    assets: number
    departments: number
    categories: number
}

export default function DashboardPage() {
    const [stats, setStats] = useState<DashboardStats>({
        assets: 0,
        departments: 0,
        categories: 0,
    })
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [assetsRes, departmentsRes, categoriesRes] = await Promise.all([
                    axios.get('http://localhost:8080/api/assets'),
                    axios.get('http://localhost:8080/api/departments'),
                    axios.get('http://localhost:8080/api/categories'),
                ])

                setStats({
                    assets: assetsRes.data.length,
                    departments: departmentsRes.data.length,
                    categories: categoriesRes.data.length,
                })
            } catch (err: any) {
                setError('Failed to fetch dashboard stats')
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [])

    if (loading) {
        return <div className="text-center py-10 text-gray-500">Loading dashboard...</div>
    }

    if (error) {
        return <div className="text-center py-10 text-red-500">{error}</div>
    }

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <DashboardCard title="Total Assets" value={stats.assets} color="bg-blue-500" />
                <DashboardCard title="Total Departments" value={stats.departments} color="bg-green-500" />
                <DashboardCard title="Categories" value={stats.categories} color="bg-purple-500" />
            </div>
        </div>
    )
}

function DashboardCard({ title, value, color }: { title: string; value: number; color: string }) {
    return (
        <div className={`rounded-2xl shadow-md text-white ${color} p-6`}>
            <h2 className="text-lg font-medium">{title}</h2>
            <p className="text-3xl font-bold mt-2">{value}</p>
        </div>
    )
}*/

'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'

interface DashboardStats {
    assets: number
    departments: number
    categories: number
}

interface Asset {
    id: number
    name: string
    status: string | { name?: string }
    category: {
        name: string
    } | null
}

export default function DashboardPage() {
    const [stats, setStats] = useState<DashboardStats>({
        assets: 0,
        departments: 0,
        categories: 0,
    })
    const [assets, setAssets] = useState<Asset[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [assetsRes, departmentsRes, categoriesRes] = await Promise.all([
                    axios.get('http://localhost:8080/api/assets'),
                    axios.get('http://localhost:8080/api/departments'),
                    axios.get('http://localhost:8080/api/categories'),
                ])

                setStats({
                    assets: assetsRes.data.length,
                    departments: departmentsRes.data.length,
                    categories: categoriesRes.data.length,
                })

                setAssets(assetsRes.data)
            } catch (err: any) {
                setError('Failed to fetch dashboard data')
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [])

    if (loading) {
        return <div className="text-center py-10 text-gray-500">Loading dashboard...</div>
    }

    if (error) {
        return <div className="text-center py-10 text-red-500">{error}</div>
    }

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <DashboardCard title="Total Assets" value={stats.assets} color="bg-blue-500" />
                <DashboardCard title="Total Departments" value={stats.departments} color="bg-green-500" />
                <DashboardCard title="Categories" value={stats.categories} color="bg-purple-500" />
            </div>

            <div>
                <h2 className="text-xl font-semibold mb-4">Assets List</h2>
                <div className="overflow-x-auto rounded-xl shadow">
                    <table className="min-w-full bg-white divide-y divide-gray-200">
                        <thead className="bg-gray-100">
                        <tr>
                            <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Name</th>
                            <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Status</th>
                            <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Category</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                        {assets.map(asset => (
                            <tr key={asset.id} className="hover:bg-gray-50">
                                <td className="px-4 py-3 text-sm text-gray-800">{asset.name}</td>
                                <td className="px-4 py-3 text-sm text-gray-800">
                                    {typeof asset.status === 'string' ? asset.status : asset.status?.name || '-'}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-800">{asset.category?.name || '-'}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

function DashboardCard({ title, value, color }: { title: string; value: number; color: string }) {
    return (
        <div className={`rounded-2xl shadow-md text-white ${color} p-6`}>
            <h2 className="text-lg font-medium">{title}</h2>
            <p className="text-3xl font-bold mt-2">{value}</p>
        </div>
    )
}
