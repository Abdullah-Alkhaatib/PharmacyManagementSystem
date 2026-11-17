
import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { toast } from "react-toastify";
import { importDrugsCsv, upsertDrugsCsv } from "../services/drugService";
import "./CsvUpload.css";
import { CsvImportResult, CsvUpsertResult } from "../types/drugTypes";

export type CsvResult = {
    operation: string;
    totalRows: number;
    successCount: number;
    failedCount: number;
    errors: { row: number; messages: string[] }[];
};

interface CsvUploadProps {
    onUploadSuccess: () => Promise<void>;
    onResult: (result: CsvResult | null) => void;
}

function CsvUpload({ onUploadSuccess, onResult }: CsvUploadProps) {
    const importFileRef = useRef<HTMLInputElement>(null);
    const upsertFileRef = useRef<HTMLInputElement>(null);

    const [csvLoading, setCsvLoading] = useState<"import" | "upsert" | null>(null);

    const handleCsvUpload = async (file: File, operation: "import" | "upsert") => {
        if (!file.name.toLowerCase().endsWith(".csv")) {
            toast.error("Please select a CSV file.");
            return;
        }

        setCsvLoading(operation);
        onResult(null);

        try {
            let resultData: CsvResult;

            if (operation === "import") {
                const result: CsvImportResult = await importDrugsCsv(file);

                resultData = {
                    operation: "Import",
                    totalRows: result.totalRows,
                    successCount: result.importedCount,
                    failedCount: result.failedCount,
                    errors: result.errors
                };
            } else {
                const result: CsvUpsertResult = await upsertDrugsCsv(file);

                resultData = {
                    operation: "Upsert",
                    totalRows: result.totalRows,
                    successCount: result.insertedCount + result.updatedCount,
                    failedCount: result.failedCount,
                    errors: result.errors
                };
            }

            onResult(resultData);

            await onUploadSuccess();

            if (resultData.failedCount === 0) {
                toast.success("CSV processed successfully.");
            } else if (resultData.successCount > 0) {
                toast.warning("CSV processed with some errors.");
            } else {
                toast.error("No rows were processed.");
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to process CSV file.");
        } finally {
            setCsvLoading(null);
        }
    };

    return (
        <>
            <input
                type="file"
                accept=".csv"
                ref={importFileRef}
                hidden
                onChange={(e) => {
                    const file = e.target.files?.[0];

                    if (file) {
                        handleCsvUpload(file, "import");
                    }

                    e.target.value = "";
                }}
            />

            <button
                className="csv-btn import-csv-btn"
                disabled={csvLoading !== null}
                onClick={() => importFileRef.current?.click()}
            >
                <Upload size={18} />
                {csvLoading === "import" ? "Importing..." : "Import CSV"}
            </button>

            <input
                type="file"
                accept=".csv"
                ref={upsertFileRef}
                hidden
                onChange={(e) => {
                    const file = e.target.files?.[0];

                    if (file) {
                        handleCsvUpload(file, "upsert");
                    }

                    e.target.value = "";
                }}
            />

            <button
                className="csv-btn upsert-csv-btn"
                disabled={csvLoading !== null}
                onClick={() => upsertFileRef.current?.click()}
            >
                <Upload size={18} />
                {csvLoading === "upsert" ? "Processing..." : "Upsert CSV"}
            </button> 
        </>
    );
}
export default CsvUpload;
