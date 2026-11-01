import "./CreateWorkOrder.css";
import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { getDrugs } from "../services/drugService";
import type { Drug } from "../services/drugService";
import { createWorkOrder } from "../services/workOrderService";

interface OrderItem {
    id: number;
    drugId: string;
    quantity: string;
}

function CreateWorkOrder() {
    const [drugs, setDrugs] = useState<Drug[]>([]);
    const [loading, setLoading] = useState(true);
    const [patientId, setPatientId] = useState("");
    const [patientName, setPatientName] = useState("");
    const [items, setItems] = useState<OrderItem[]>([
        { id: 1, drugId: "", quantity: "1" },
    ]);
    const [submitting, setSubmitting] = useState(false);

    const navigate = useNavigate();

    // Get drugs from Inventory API
    useEffect(() => {
        const fetchDrugs = async () => {
            try {
                const data = await getDrugs();
                setDrugs(data);
            } catch (error) {
                console.error("Failed to load drugs:", error);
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
            { id: Date.now(), drugId: "", quantity: "1" },
        ]);
    };

    // Remove drug row
    const removeItem = (id: number) => {
        setItems(items.filter((item) => item.id !== id));
    };

    // Update selected drug
    const handleDrugChange = (id: number, drugId: string) => {
        setItems(
            items.map((item) =>
                item.id === id ? { ...item, drugId } : item
            )
        );
    };

    // Update quantity
    const handleQuantityChange = (id: number, quantity: string) => {
        setItems(
            items.map((item) =>
                item.id === id ? { ...item, quantity } : item
            )
        );
    };

    // Calculate total price
    const totalPrice = items.reduce((total, item) => {
        const selectedDrug = drugs.find(
            (drug) => drug.drugId === Number(item.drugId)
        );

        return total + (selectedDrug ? selectedDrug.price * Number(item.quantity) : 0);
    }, 0);

    // Submit the work order
    const handleSubmit = async () => {
        // Validate patient information
        if (!patientId || Number(patientId) <= 0) {
            toast.error("Please enter a valid Patient ID.");
            return;
        }

        if (!patientName.trim()) {
            toast.error("Please enter Patient Name.");
            return;
        }

        // Validate order items
        if (items.some((item) => !item.drugId)) {
            toast.error("Please select a drug for every item.");
            return;
        }

        if (items.some((item) => item.quantity.trim() === "" || Number(item.quantity) <= 0)) {
            toast.error("Quantity must be greater than zero.");
            return;
        }

        // Check duplicate drugs
        const selectedDrugIds = items.map((item) => item.drugId);

        if (new Set(selectedDrugIds).size !== selectedDrugIds.length) {
            toast.error("You cannot select the same drug more than once.");
            return;
        }

        // Check available stock
        for (const item of items) {
            const drug = drugs.find(
                (drug) => drug.drugId === Number(item.drugId)
            );

            if (!drug) {
                toast.error("Selected drug was not found.");
                return;
            }

            if (Number(item.quantity) > drug.quantity) {
                toast.error(
                    `Insufficient stock for ${drug.name}. Available: ${drug.quantity}`
                );
                return;
            }
        }

        try {
            setSubmitting(true);

            await createWorkOrder({
                patientId: Number(patientId),
                patientName: patientName.trim(),
                items: items.map((item) => ({
                    drugId: Number(item.drugId),
                    quantity: Number(item.quantity),
                })),
            });

            toast.success("Work order created successfully!");

            navigate("/work-orders");
        } catch (error) {
            console.error("Failed to create work order:", error);
            toast.error("Failed to create work order. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="create-order-page">
            <div className="page-header">
                <div>
                    <h1>Create Work Order</h1>
                    <p>Create a new medication order for a patient.</p>
                </div>

                <Link to="/work-orders" className="back-btn">
                    Back to Work Orders
                </Link>
            </div>

            <div className="order-form-card">
                <h2>Patient Information</h2>

                <div className="form-group">
                    <label>Patient ID</label>
                    <input
                        type="number"
                        placeholder="Enter patient ID"
                        value={patientId}
                        onChange={(e) => setPatientId(e.target.value)}
                    />
                </div>

                <div className="form-group">
                    <label>Patient Name</label>
                    <input
                        type="text"
                        placeholder="Enter patient name"
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                    />
                </div>

                <div className="form-divider"></div>

                <div className="order-items-header">
                    <h2>Order Items</h2>

                    <button
                        type="button"
                        className="add-item-btn"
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

                    return (
                        <div className="order-item-row" key={item.id}>
                            <div className="form-group">
                                <label>Drug</label>

                                <select
                                    value={item.drugId}
                                    onChange={(e) =>
                                        handleDrugChange(item.id, e.target.value)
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
                                                disabled={drug.quantity === 0}
                                            >
                                                {drug.name} {" - "}
                                                {/* - $ */}
                                                {/* {drug.price.toFixed(2)}  */}
                                                
                                                ({drug.quantity} available)
                                            </option>
                                        ))
                                    )}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Quantity</label>

                                <input
                                    type="number"
                                    min="1"
                                    max={selectedDrug?.quantity}
                                    value={item.quantity}
                                    onChange={(e) =>
                                        handleQuantityChange(
                                            item.id,
                                            e.target.value
                                        )
                                    }
                                />

                                {selectedDrug && (
                                    <small>
                                        {/* Available: {selectedDrug.quantity} */}
                                    </small>
                                )}
                            </div>

                            <button
                                type="button"
                                className="remove-item-btn"
                                onClick={() => removeItem(item.id)}
                                disabled={items.length === 1}
                                title="Remove drug"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    );
                })}

                <div className="form-divider"></div>

                <div className="order-total">
                    <span>Total Price</span>
                    <h2>${totalPrice.toFixed(2)}</h2>
                </div>

                <button
                    type="button"
                    className="submit-order-btn"
                    onClick={handleSubmit}
                    disabled={loading || submitting}
                >
                    {submitting ? "Creating..." : "Create Work Order"}
                </button>
            </div>
        </div>
    );
}

export default CreateWorkOrder;
