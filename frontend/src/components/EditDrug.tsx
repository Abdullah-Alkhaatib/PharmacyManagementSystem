import "./AddDrug.css";
import { useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { updateDrug } from "../services/drugService";
import { Drug } from "../types/drugTypes";

interface EditDrugProps {
    drug: Drug;
    onClose: () => void;
    onDrugUpdated: (drug: Drug) => void;
}

function EditDrug({ drug, onClose, onDrugUpdated }: EditDrugProps) {
    const [name, setName] = useState(drug.name);
    const [description, setDescription] = useState(drug.description);
    const [manufacturer, setManufacturer] = useState(drug.manufacturer);
    const [quantity, setQuantity] = useState(String(drug.quantity));
    const [price, setPrice] = useState(String(drug.price));
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        try {
            setLoading(true);
            setError("");

            await updateDrug(drug.drugId, {
                name: name.trim(),
                description: description.trim(),
                manufacturer: manufacturer.trim(),
                quantity: Number(quantity),
                price: Number(price),
            });

            onDrugUpdated({
                ...drug,
                name: name.trim(),
                description: description.trim(),
                manufacturer: manufacturer.trim(),
                quantity: Number(quantity),
                price: Number(price),
            });
            onClose();
        } catch (error) {
            console.error(error);
            setError("Failed to update drug. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return createPortal(
        <div className="add-drug-overlay">
            <div className="add-drug-modal">
                <div className="modal-header">
                    <h2>Edit Drug</h2>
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
                        />
                    </div>

                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                    </div>

                    <div className="form-group">
                        <label>Manufacturer</label>
                        <input
                            type="text"
                            required
                            value={manufacturer}
                            onChange={(e) => setManufacturer(e.target.value)}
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
                            />
                        </div>
                    </div>

                    {error && <p className="form-error">{error}</p>}

                    <div className="modal-actions">
                        <button type="button" className="cancel-btn" onClick={onClose}>
                            Cancel
                        </button>

                        <button type="submit" className="save-btn" disabled={loading}>
                            {loading ? "Updating..." : "Update Drug"}
                        </button>
                    </div>
                </form>
            </div>
        </div>,
        document.body
    );
}

export default EditDrug;