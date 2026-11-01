import api from "./api";

export interface Drug {
    drugId: number;
    name: string;
    description: string;
    manufacturer: string;
    quantity: number;
    price: number;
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