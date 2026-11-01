
import "./EditWorkOrder.css";
import { useEffect, useState } from "react";
import { X, ClipboardList, Plus, Trash2 } from "lucide-react";
import { toast } from "react-toastify";

import type { WorkOrder } from "../services/workOrderService";
import { updateWorkOrder } from "../services/workOrderService";

import { getDrugs } from "../services/drugService";
import type { Drug } from "../services/drugService";

interface EditWorkOrderProps {
    workOrder: WorkOrder;
    onClose: () => void;
    onWorkOrderUpdated: (workOrder: WorkOrder) => void;
}

interface OrderItem {
    id: number;
    drugId: string;
    quantity: number;
}

function EditWorkOrder({
    workOrder,
    onClose,
    onWorkOrderUpdated,
}: EditWorkOrderProps) {

    const [drugs, setDrugs] = useState<Drug[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [patientId, setPatientId] = useState(
        workOrder.patientId.toString()
    );

    const [patientName, setPatientName] = useState(
        workOrder.patientName
    );

    const [items, setItems] = useState<OrderItem[]>(
        workOrder.items.map((item) => ({
            id: item.id,
            drugId: item.drugId.toString(),
            quantity: item.quantity,
        }))
    );

    // Get drugs from Inventory API
    useEffect(() => {
        const fetchDrugs = async () => {
            try {
                const data = await getDrugs();
                setDrugs(data);
            } catch (error) {
                console.error("Failed to load drugs:", error);
                toast.error("Failed to load drugs.");
            } finally {
                setLoading(false);
            }
        };

        fetchDrugs();
    }, []);

    // Add new drug row
    const addItem = () => {
        setItems([
            ...items,
            {
                id: Date.now(),
                drugId: "",
                quantity: 1,
            },
        ]);
    };

    // Remove drug row
    const removeItem = (id: number) => {
        setItems(items.filter((item) => item.id !== id));
    };

    // Calculate total price
    const totalPrice = items.reduce((total, item) => {
        const drug = drugs.find(
            (drug) => drug.drugId === Number(item.drugId)
        );

        return total + (drug ? drug.price * item.quantity : 0);
    }, 0);

    // Get original quantity of a drug in this work order
    const getOriginalQuantity = (drugId: number) => {
        return workOrder.items
            .filter((item) => item.drugId === drugId)
            .reduce((total, item) => total + item.quantity, 0);
    };

    // Update work order
    const handleSubmit = async () => {
        if (!patientId || Number(patientId) <= 0) {
            toast.error("Please enter a valid Patient ID.");
            return;
        }

        if (!patientName.trim()) {
            toast.error("Please enter Patient Name.");
            return;
        }

        if (items.length === 0 || items.some((item) => !item.drugId)) {
            toast.error("Please select a drug for every item.");
            return;
        }

        if (items.some((item) => item.quantity <= 0)) {
            toast.error("Quantity must be greater than zero.");
            return;
        }

        const drugIds = items.map((item) => Number(item.drugId));

        if (new Set(drugIds).size !== drugIds.length) {
            toast.error("You cannot select the same drug more than once.");
            return;
        }

        // Check available stock, including the quantity
        // already reserved by this work order.
        for (const item of items) {
            const drug = drugs.find(
                (drug) => drug.drugId === Number(item.drugId)
            );

            if (!drug) {
                toast.error("Selected drug was not found.");
                return;
            }

            const availableQuantity =
                drug.quantity + getOriginalQuantity(drug.drugId);

            if (item.quantity > availableQuantity) {
                toast.error(
                    `Insufficient stock for ${drug.name}. Available: ${availableQuantity}`
                );
                return;
            }
        }

        try {
            setSubmitting(true);

            const updatedWorkOrder = await updateWorkOrder(
                workOrder.workOrderId,
                {
                    patientId: Number(patientId),
                    patientName: patientName.trim(),
                    items: items.map((item) => ({
                        drugId: Number(item.drugId),
                        quantity: item.quantity,
                    })),
                }
            );

            onWorkOrderUpdated(updatedWorkOrder);
            toast.success("Work order updated successfully!");
            onClose();

        } catch (error) {
            console.error("Failed to update work order:", error);
            toast.error("Failed to update work order. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="edit-order-overlay">
            <div className="edit-order-modal">

                <div className="edit-order-header">
                    <div className="edit-order-title">
                        <div className="edit-order-icon">
                            <ClipboardList size={22} />
                        </div>

                        <div>
                            <h2>Edit Work Order #{workOrder.workOrderId}</h2>
                            <span>Update patient and medication details</span>
                        </div>
                    </div>

                    <button className="close-btn" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                <div className="edit-order-body">

                    <h3>Patient Information</h3>

                    <div className="edit-order-form-group">
                        <label>Patient ID</label>
                        <input
                            type="number"
                            value={patientId}
                            onChange={(e) => setPatientId(e.target.value)}
                        />
                    </div>

                    <div className="edit-order-form-group">
                        <label>Patient Name</label>
                        <input
                            type="text"
                            value={patientName}
                            onChange={(e) => setPatientName(e.target.value)}
                        />
                    </div>

                    <div className="edit-order-divider"></div>

                    <div className="edit-order-items-header">
                        <h3>Order Items</h3>

                        <button
                            type="button"
                            className="edit-add-item-btn"
                            onClick={addItem}
                        >
                            <Plus size={17} />
                            Add Drug
                        </button>
                    </div>

                    {items.map((item) => {
                        const selectedDrug = drugs.find(
                            (drug) => drug.drugId === Number(item.drugId)
                        );

                        const availableQuantity = selectedDrug
                            ? selectedDrug.quantity +
                            getOriginalQuantity(selectedDrug.drugId)
                            : 0;

                        return (
                            <div className="edit-order-item-row" key={item.id}>

                                <div className="edit-order-form-group">
                                    <label>Drug</label>

                                    <select
                                        value={item.drugId}
                                        onChange={(e) =>
                                            setItems(
                                                items.map((currentItem) =>
                                                    currentItem.id === item.id
                                                        ? {
                                                            ...currentItem,
                                                            drugId: e.target.value,
                                                        }
                                                        : currentItem
                                                )
                                            )
                                        }
                                    >
                                        <option value="">Select a drug</option>

                                        {loading ? (
                                            <option disabled>
                                                Loading drugs...
                                            </option>
                                        ) : (
                                            drugs.map((drug) => (
                                                <option
                                                    key={drug.drugId}
                                                    value={drug.drugId}
                                                    disabled={
                                                        drug.quantity === 0 &&
                                                        getOriginalQuantity(drug.drugId) === 0
                                                    }
                                                >
                                                    {drug.name} 
                                                    {/* - $ */}
                                                    {/* {drug.price.toFixed(2)} ( */}
                                                    {/* {drug.quantity + */}
                                                        {/* getOriginalQuantity(drug.drugId)} */}
                                                    {/* available) */}
                                                </option>
                                            ))
                                        )}
                                    </select>
                                </div>

                                <div className="edit-order-form-group">
                                    <label>Quantity</label>

                                    <input
                                        type="number"
                                        min="1"
                                        value={item.quantity}
                                        onChange={(e) =>
                                            setItems(
                                                items.map((currentItem) =>
                                                    currentItem.id === item.id
                                                        ? {
                                                            ...currentItem,
                                                            quantity: Number(e.target.value),
                                                        }
                                                        : currentItem
                                                )
                                            )
                                        }
                                    />

                                    {selectedDrug && (
                                        <small>
                                            Available: {availableQuantity}
                                        </small>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    className="edit-remove-item-btn"
                                    onClick={() => removeItem(item.id)}
                                    disabled={items.length === 1}
                                    title="Remove drug"
                                >
                                    <Trash2 size={18} />
                                </button>

                            </div>
                        );
                    })}

                    <div className="edit-order-divider"></div>

                    <div className="edit-order-total">
                        <span>Total Price</span>
                        <h2>${totalPrice.toFixed(2)}</h2>
                    </div>

                    <div className="edit-order-footer">
                        <button
                            type="button"
                            className="edit-cancel-btn"
                            onClick={onClose}
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            className="edit-save-btn"
                            onClick={handleSubmit}
                            disabled={loading || submitting}
                        >
                            {submitting ? "Updating..." : "Update Work Order"}
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default EditWorkOrder;
