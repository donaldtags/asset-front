'use client';
import { useEffect, useState } from "react";
import ExportButton from "@/components/ExportButton";
import ImportButton from "@/components/ImportButton";
import postgres from "postgres";
import value = postgres.toPascal.value;

export default function ReportsPage() {
    const [reportData, setReportData] = useState<any[]>([]);

    useEffect(() => {
        // Replace with actual backend API call for report data
        fetch("/api/assets") // or /api/reports/assets
            .then((res) => res.json())
            .then((data) => setReportData(data))
            .catch((err) => console.error("Failed to fetch report data", err));
    }, []);

    const handleImport = (data: any[]) => {
        console.log("Imported Excel Data:", data);
        setReportData(prev => [...prev, ...data]);

        /*this is for when i have created the api to Send to backend*/
        // fetch("/api/import/assets", {
        //   method: "POST",
        //   headers: { "Content-Type": "application/json" },
        //   body: JSON.stringify(data),
        // });
    };

    return (
        <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Asset Reports</h1>
                <div className="flex gap-2">
                    <ImportButton onImport={handleImport} />
                    <ExportButton data={reportData} filename="asset_report.csv" />
                </div>
            </div>

            <div className="overflow-x-auto rounded border">
                <table className="min-w-full text-sm border-collapse border">
                    <thead className="bg-gray-100 text-left">
                    <tr>
                        {reportData.length > 0 &&
                            Object.keys(reportData[0]).map((key) => (
                                <th key={key} className="border px-4 py-2 font-semibold">
                                    {key}
                                </th>
                            ))}
                    </tr>
                    </thead>
                    <tbody>
                    {reportData.map((row, idx) => (
                        <tr key={idx} className="hover:bg-gray-50">
                            {Object.values(row).map((val, i) => (
                                <td key={i} className="border px-4 py-2">
                                    {val}
                                </td>
                            ))}
                        </tr>
                    ))}
                    </tbody>
                </table>
                {reportData.length === 0 && (
                    <p className="text-center text-gray-500 py-8">No report data available</p>
                )}
            </div>
        </div>
    );
}
