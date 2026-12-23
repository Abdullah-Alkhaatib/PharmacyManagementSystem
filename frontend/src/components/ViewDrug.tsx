import { Drug } from "../types/drugTypes";
import "./ViewDrug.css";
import { createPortal } from "react-dom";
import { X, Pill } from "lucide-react";

interface ViewDrugProps {
    drug: Drug;
    onClose: () => void;
}

function ViewDrug({ drug, onClose }: ViewDrugProps) {
    return createPortal(
        <div className="view-drug-overlay">
            <div className="view-drug-modal">
                <div className="view-drug-header">
                    <div className="view-drug-title">
                        <div className="view-drug-icon">
                            <Pill size={22} />
                        </div>

                        <div>
                            <h2>{drug.name}</h2>
                            <span>Drug Details</span>
                        </div>
                    </div>

                    <button className="close-btn" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                <div className="view-drug-details">
                    <div className="detail-item">
                        <span>Drug ID</span>
                        <strong>{drug.drugId}</strong>
                    </div>

                    <div className="detail-item">
                        <span>Manufacturer</span>
                        <strong>{drug.manufacturer}</strong>
                    </div>

                    <div className="detail-item">
                        <span>Quantity</span>
                        <strong>{drug.quantity}</strong>
                    </div>

                    <div className="detail-item">
                        <span>Price</span>
                        <strong>${drug.price.toFixed(2)}</strong>
                    </div>

                    <div className="detail-item description-item">
                        <span>Description</span>
                        <strong>{drug.description || "No description available"}</strong>
                    </div>
                </div>

                <div className="view-drug-footer">
                    <button className="close-details-btn" onClick={onClose}>
                        Close
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}

export default ViewDrug;
