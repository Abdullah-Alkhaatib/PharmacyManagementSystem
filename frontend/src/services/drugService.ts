import api from "./drugApi";

export interface Drug {
    drugId: number;
    name: string;
    description: string;
    manufacturer: string;
    quantity: number;
    price: number;
}

// interface csv import
export interface CsvImportResult {
    message: string;
    totalRows: number;
    importedCount: number;
    failedCount: number;
    errors: {
        row: number;
        messages: string[];
    }[];
}

// import csv upsert
export interface CsvUpsertResult {
    message: string;
    totalRows: number;
    insertedCount: number;
    updatedCount: number;
    failedCount: number;
    errors: {
        row: number;
        messages: string[];
    }[];
}

// Get all drugs
export const getDrugs = async (): Promise<Drug[]> => {
    const response = await api.get<Drug[]>("/Drugs");

    return response.data;
};

// Create a new drug
export const addDrug = async (drug: Omit<Drug, "drugId">): Promise<Drug> => {
    const response = await api.post<Drug>("/Drugs", drug);

    return response.data;
};


// update drug
export const updateDrug = async (
    id: number,
    drug: Omit<Drug, "drugId">
): Promise<Drug> => {
    const response = await api.put<Drug>(`/Drugs/${id}`, drug);
    return response.data;
};


// Delete a drug
export const deleteDrug = async (id: number): Promise<void> => {
    await api.delete(`/Drugs/${id}`);
};

// Import drugs from CSV
export const importDrugsCsv = async (file: File): Promise<CsvImportResult> => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post<CsvImportResult>("/Drugs/import-csv", formData);

    return response.data;
}

// Upsert drugs from CSV
export const upsertDrugsCsv = async (file: File): Promise<CsvUpsertResult> => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post<CsvUpsertResult>("/Drugs/upsert-csv", formData);

    return response.data;
}