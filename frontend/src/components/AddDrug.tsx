
import "./AddDrug.css";
import { useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { addDrug } from "../services/drugService";
import { Drug } from "../types/drugTypes";

interface AddDrugProps {
    onClose: () => void;
    onDrugAdded: (drug: Drug) => void;
}

function AddDrug({ onClose, onDrugAdded }: AddDrugProps) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [manufacturer, setManufacturer] = useState("");
    const [quantity, setQuantity] = useState("");
    const [price, setPrice] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!name.trim() || !manufacturer.trim() || !quantity || !price) {
            setError("Please fill in all required fields.");
            return;
        }

        if (Number(quantity) < 0 || Number(price) < 0) {
            setError("Quantity and price cannot be negative.");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const newDrug = await addDrug({
                name: name.trim(),
                description: description.trim(),
                manufacturer: manufacturer.trim(),
                quantity: Number(quantity),
                price: Number(price),
            });

            onDrugAdded(newDrug);
            onClose();
        } catch (error) {
            console.error(error);
            setError("Failed to add drug. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return createPortal(
        <div className="add-drug-overlay">
            <div className="add-drug-modal">
                <div className="modal-header">
                    <h2>Add New Drug</h2>
                    <button type="button" className="close-btn" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Drug Name</label>
                        <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter drug name"
                        />
                    </div>

                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Enter description"
                        />
                    </div>

                    <div className="form-group">
                        <label>Manufacturer</label>
                        <input
                            type="text"
                            required
                            value={manufacturer}
                            onChange={(e) => setManufacturer(e.target.value)}
                            placeholder="Enter manufacturer"
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Quantity</label>
                            <input
                                type="number"
                                min="0"
                                required
                                value={quantity}
                                onChange={(e) => setQuantity(e.target.value)}
                                placeholder="0"
                            />
                        </div>

                        <div className="form-group">
                            <label>Price</label>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                required
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                placeholder="0.00"
                            />
                        </div>
                    </div>

                    {error && <p className="form-error">{error}</p>}

                    <div className="modal-actions">
                        <button type="button" className="cancel-btn" onClick={onClose}>
                            Cancel
                        </button>

                        <button type="submit" className="save-btn" disabled={loading}>
                            {loading ? "Saving..." : "Save Drug"}
                        </button>
                    </div>
                </form>
            </div>
        </div>,
        document.body
    );
}

export default AddDrug;
