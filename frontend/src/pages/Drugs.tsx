import "./Drugs.css";
import { useEffect, useState } from "react";
import { Plus, Search, Pill } from "lucide-react";
import { getDrugs } from "../services/drugService";
import AddDrug from "../components/AddDrug";
import ViewDrug from "../components/ViewDrug";
import EditDrug from "../components/EditDrug";
import DeleteDrug from "../components/DeleteDrug";
import CsvUpload, { CsvResult } from "../components/CsvUpload";
import { Drug } from "../types/drugTypes";

function Drugs() {
    const [drugs, setDrugs] = useState<Drug[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [showAddDrug, setShowAddDrug] = useState(false);
    const [selectedDrug, setSelectedDrug] = useState<Drug | null>(null);
    const [editingDrug, setEditingDrug] = useState<Drug | null>(null);

    const [csvResult, setCsvResult] = useState<CsvResult | null>(null);

    useEffect(() => {
        const fetchDrugs = async () => {
            try {
                const data = await getDrugs();
                setDrugs(data);
            } catch (error) {
                setError("Failed to load drugs.");
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchDrugs();
    }, []);

    const refreshDrugs = async () => {
        const updatedDrugs = await getDrugs();
        setDrugs(updatedDrugs);
    };


    const filteredDrugs = drugs.filter((drug) =>
        drug.name.toLocaleLowerCase().includes(searchTerm.toLocaleLowerCase()));

    return (
        <div className="drugs-page">
            <div className="page-header">
                <div>
                    <h1>Drugs</h1>
                    <p>Manage your pharmacy inventory and medications.</p>
                </div>

                <div className="page-header-actions">

                    <button
                        className="add-drug-btn"
                        onClick={() => setShowAddDrug(true)}
                    >
                        <Plus size={18} />
                        Add Drug
                    </button>

                    <CsvUpload
                        onUploadSuccess={refreshDrugs}
                        onResult={setCsvResult}
                    />

                </div>
            </div>

            <div className="drugs-toolbar">
                <div className="drugs-search">
                    <Search size={18} />
                    <input type="text"
                        placeholder="Search drugs..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {csvResult && (
                <div className="csv-result">
                    <h3>{csvResult.operation} CSV Result</h3>

                    <p>Total Rows: {csvResult.totalRows}</p>

                    <p>Successfully Processed: {csvResult.successCount}</p>

                    <p>Failed Rows: {csvResult.failedCount}</p>

                    {csvResult.errors.length > 0 && (
                        <div className="csv-errors">
                            <h4>Errors:</h4>

                            {csvResult.errors.map((error, index) => (
                                <div key={index} className="csv-error-item">
                                    <strong>Row {error.row}:</strong>

                                    <ul>
                                        {error.messages.map((message, i) => (
                                            <li key={i}>{message}</li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            <div className="drugs-table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Drug ID</th>
                            <th>Drug Name</th>
                            <th>Manufacturer</th>
                            <th>Quantity</th>
                            <th>Price</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={6}>Loading drugs...</td>
                            </tr>
                        ) : error ? (
                            <tr>
                                <td colSpan={6}>{error}</td>
                            </tr>
                        ) : drugs.length === 0 ? (
                            <tr>
                                <td colSpan={6}>No drugs found.</td>
                            </tr>
                        ) : (
                            filteredDrugs.map((drug) => (
                                <tr key={drug.drugId}>
                                    <td>{drug.drugId}</td>
                                    <td>
                                        <div className="drug-name">
                                            <div className="drug-icon">
                                                <Pill size={18} />
                                            </div>
                                            {drug.name}
                                        </div>
                                    </td>
                                    <td>{drug.manufacturer}</td>
                                    <td>{drug.quantity}</td>
                                    <td>${drug.price.toFixed(2)}</td>
                                    <td>
                                        <div className="drug-actions">
                                            <button
                                                className="action-btn"
                                                onClick={() => setSelectedDrug(drug)}
                                            >
                                                View
                                            </button>

                                            <button
                                                className="action-btn"
                                                onClick={() => setEditingDrug(drug)}
                                            >
                                                Edit
                                            </button>

                                            <DeleteDrug
                                                drugId={drug.drugId}
                                                drugName={drug.name}
                                                onDrugDeleted={(deletedId) => {
                                                    setDrugs((prevDrugs) =>
                                                        prevDrugs.filter((item) => item.drugId !== deletedId)
                                                    );
                                                }}
                                            />
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {showAddDrug && (
                <AddDrug
                    onClose={() => setShowAddDrug(false)}
                    onDrugAdded={(newDrug) => setDrugs((prevDrugs) => [...prevDrugs, newDrug])}
                />
            )}

            {selectedDrug && (
                <ViewDrug
                    drug={selectedDrug}
                    onClose={() => setSelectedDrug(null)}
                />
            )}

            {editingDrug && (
                <EditDrug
                    drug={editingDrug}
                    onClose={() => setEditingDrug(null)}
                    onDrugUpdated={(updatedDrug) => {
                        setDrugs((prevDrugs) =>
                            prevDrugs.map((drug) =>
                                drug.drugId === updatedDrug.drugId
                                    ? updatedDrug
                                    : drug
                            )
                        );
                    }}
                />
            )}
        </div>
    );
}

export default Drugs;
