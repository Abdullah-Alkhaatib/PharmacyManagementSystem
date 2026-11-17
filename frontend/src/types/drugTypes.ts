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


export interface DrugFilter {
    drugId?: number;
    name?: string;
    description?: string;
    manufacturer?: string;
    minQuantity?: number;
    maxQuantity?: number;
    minPrice?: number;
    maxPrice?: number;
}