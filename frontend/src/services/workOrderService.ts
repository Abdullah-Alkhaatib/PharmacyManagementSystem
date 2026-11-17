import { CreateWorkOrderRequest, WorkOrder, WorkOrderStatus, WorkOrderFilter } from "../types/workOrderTypes";
import workOrderApi from "./workOrderApi";

// Get all work orders
export const getWorkOrders = async (): Promise<WorkOrder[]> => {
    const response = await workOrderApi.get<WorkOrder[]>("/WorkOrder");
    return response.data;
};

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

// Update work order status
export const updateWorkOrderStatus = async (id: number, status: WorkOrderStatus): Promise<void> => {
    await workOrderApi.patch(`/WorkOrder/${id}/status`, { status });
};


// Filter work orders
export const filterWorkOrders = async (
    filters: WorkOrderFilter
): Promise<WorkOrder[]> => {
    const response = await workOrderApi.get<WorkOrder[]>("/WorkOrder/filter", {
        params: filters
    });

    return response.data;
};