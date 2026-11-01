import workOrderApi from "./workOrderApi";

export interface WorkOrderItem {
    id: number;
    drugId: number;
    quantity: number;
    unitPrice: number;
}

export interface WorkOrder {
    workOrderId: number;
    patientId: number;
    patientName: string;
    totalPrice: number;
    createdAt: string;
    items: WorkOrderItem[];
}

// Get all work orders
export const getWorkOrders = async (): Promise<WorkOrder[]> => {
    const response = await workOrderApi.get<WorkOrder[]>("/WorkOrder");
    return response.data;
};



export interface CreateWorkOrderRequest {
    patientId: number;
    patientName: string;
    items: {
        drugId: number;
        quantity: number;
    }[];
}

// Create a new work order
export const createWorkOrder = async (
    workOrder: CreateWorkOrderRequest
): Promise<WorkOrder> => {
    const response = await workOrderApi.post<WorkOrder>(
        "/WorkOrder",
        workOrder
    );

    return response.data;
};


// Update a work order

export const updateWorkOrder = async (
    id: number,
    workOrder: CreateWorkOrderRequest
): Promise<WorkOrder> => {
    const response = await workOrderApi.put<WorkOrder>(
        `/WorkOrder/${id}`,
        workOrder
    );

    return response.data;
};

// Delete a work order
export const deleteWorkOrder = async (id: number): Promise<void> => {
    await workOrderApi.delete(`/WorkOrder/${id}`);
};