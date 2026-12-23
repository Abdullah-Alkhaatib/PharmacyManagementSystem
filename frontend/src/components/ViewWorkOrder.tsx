import "./ViewWorkOrder.css";
import "./ViewDrug.css";
import { createPortal } from "react-dom";
import { X, ClipboardList } from "lucide-react";
import { useEffect, useState } from "react";
import { getDrugs } from "../services/drugService";
import { WorkOrder } from "../types/workOrderTypes";
import { Drug } from "../types/drugTypes";

interface ViewWorkOrderProps {
    workOrder: WorkOrder;
    onClose: () => void;
}

function ViewWorkOrder({ workOrder, onClose }: ViewWorkOrderProps) {

    const [drugs, setDrugs] = useState<Drug[]>([]);

    useEffect(() => {
        const fetchDrugs = async () => {
            try {
                const data = await getDrugs();
                setDrugs(data);
            } catch (error) {
                console.error("Failed to load drugs:", error);
            }
        };

        fetchDrugs();
    }, []);

    return createPortal(
        <div className="view-drug-overlay">
            <div className="view-work-order-modal">
                <div className="view-drug-header">
                    <div className="view-drug-title">
                        <div className="view-drug-icon">
                            <ClipboardList size={22} />
                        </div>
                        <div>
                            <h2>Work Order {workOrder.workOrderId}</h2>
                            <span>Order Details</span>
                        </div>
                    </div>

                    <button className="close-btn" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                <div className="view-drug-details">
                    <div className="detail-item">
                        <span>Patient ID</span>
                        <strong>{workOrder.patientId}</strong>
                    </div>

                    <div className="detail-item">
                        <span>Patient Name</span>
                        <strong>{workOrder.patientName}</strong>
                    </div>

                    <div className="detail-item">
                        <span>Created At</span>
                        <strong>
                            {new Date(workOrder.createdAt).toLocaleString()}
                        </strong>
                    </div>

                    <div className="detail-item">
                        <span>Total Price</span>
                        <strong>${workOrder.totalPrice.toFixed(2)}</strong>
                    </div>

                    <div className="detail-item">
                        <span>Status</span>
                        <div>
                            <span className={`status-badge status-${workOrder.status.toLowerCase()}`}>
                                {workOrder.status === "OnWay" ? "On Way" : workOrder.status}
                            </span>
                        </div>
                    </div>
                </div>

                <h3 className="order-items-title">Order Items</h3>

                <div className="order-items-table">
                    <table>
                        <thead>
                            <tr>
                                <th>Drug Name</th>
                                <th>Quantity</th>
                                <th>Unit Price</th>
                                <th>Subtotal</th>
                            </tr>
                        </thead>

                        <tbody>
                            {workOrder.items.map((item) => (
                                <tr key={item.id}>
                                    <td>
                                        {drugs.find((drug) => drug.drugId === item.drugId)?.name || "Deleted Drug"}
                                    </td>
                                    <td>{item.quantity}</td>
                                    <td>${item.unitPrice.toFixed(2)}</td>
                                    <td>
                                        ${(item.quantity * item.unitPrice).toFixed(2)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="view-work-order-footer">
                    <button onClick={onClose}>Close</button>
                </div>
            </div>
        </div>,
        document.body
    );
}

export default ViewWorkOrder;
