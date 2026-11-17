export interface WorkOrderItem {
    id: number;
    drugId: number;
    quantity: number;
    unitPrice: number;
}

export interface CreateWorkOrderRequest {
    patientId: number;
    patientName: string;
    items: {
        drugId: number;
        quantity: number;
    }[];
}

export type WorkOrderStatus = "New" | "OnWay" | "Delivered" | "Received" | "Cancelled";

export interface WorkOrder {
    workOrderId: number;
    patientId: number;
    patientName: string;
    totalPrice: number;
    createdAt: string;
    status: WorkOrderStatus;
    items: WorkOrderItem[];
}


export interface WorkOrderFilter {
    workOrderId?: number;
    patientId?: number;
    patientName?: string;
    status?: WorkOrderStatus;
    fromDate?: string;
    toDate?: string;
    minTotalPrice?: number;
    maxTotalPrice?: number;
    drugId?: number;
}