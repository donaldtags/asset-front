'use client';
import { Button } from "@/app/ui/button"; // or wherever your button lives
import { saveAs } from "file-saver";
import { Download } from "lucide-react";

interface ExportButtonProps {
    data: any[];
    filename?: string;
}

export default function ExportButton({ data, filename = "report.csv" }: ExportButtonProps) {
    const handleExport = () => {
        if (!data.length) {
            alert("No data to export");
            return;
        }

        const headers = Object.keys(data[0]).join(",");
        const rows = data.map(row =>
            Object.values(row).map(val => `"${String(val ?? '').replace(/"/g, '""')}"`).join(",")
        );

        const csv = [headers, ...rows].join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        saveAs(blob, filename);
    };

    return (
        <Button onClick={handleExport} className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export CSV
        </Button>
    );
}
