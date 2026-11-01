import { deleteDrug } from "../services/drugService";
import { toast } from "react-toastify";

interface DeleteDrugProps {
    drugId: number;
    drugName: string;
    onDrugDeleted: (drugId: number) => void;
}

function DeleteDrug({ drugId, drugName, onDrugDeleted }: DeleteDrugProps) {

    const handleDelete = async () => {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${drugName}?`
        );

        if (!confirmed) return;

        try {
            await deleteDrug(drugId);
            onDrugDeleted(drugId);
            toast.success(`${drugName} deleted successfully.`);
        } catch (error) {
            console.error(error);
            toast.error("Failed to delete drug.");
        }
    };

    return (
        <button className="action-btn delete-btn" onClick={handleDelete}>
            Delete
        </button>
    );
}

export default DeleteDrug;