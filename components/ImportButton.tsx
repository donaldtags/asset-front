'use client';
import { useRef } from "react";
import * as XLSX from "xlsx";
import { Button } from "@/app/ui/button"; // update path if needed
import { Upload } from "lucide-react";

interface ImportButtonProps {
    onImport: (data: any[]) => void;
}

export default function ImportButton({ onImport }: ImportButtonProps) {
    const inputRef = useRef<HTMLInputElement>(null);

    const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            const binaryStr = evt.target?.result;
            const workbook = XLSX.read(binaryStr, { type: "binary" });
            const sheetName = workbook.SheetNames[0];
            const sheet = workbook.Sheets[sheetName];
            const data = XLSX.utils.sheet_to_json(sheet, { defval: "" });
            onImport(data);
        };
        reader.readAsBinaryString(file);
    };

    return (
        <>
            <input
                ref={inputRef}
                type="file"
                accept=".xlsx,.xls"
                className="hidden"
                onChange={handleFile}
            />
            <Button onClick={() => inputRef.current?.click()} className="flex items-center gap-2">
                <Upload className="w-4 h-4" />
                Import Excel
            </Button>
        </>
    );
}
