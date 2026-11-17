
import { useState } from "react";
import { Search, RotateCcw, Filter } from "lucide-react";
import { toast } from "react-toastify";
import { filterDrugs } from "../services/drugService";
import type { Drug } from "../types/drugTypes";
import "./DrugFilter.css";

function DrugFilter() {

    const [filters, setFilters] = useState({
        drugId: "",
        name: "",
        description: "",
        manufacturer: "",
        minQuantity: "",
        maxQuantity: "",
        minPrice: "",
        maxPrice: ""
    });

    const [drugs, setDrugs] = useState<Drug[]>([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;

        setFilters(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSearch = async () => {
        try {
            setLoading(true);
            setSearched(true);

            const activeFilters = {
                ...(filters.drugId && { drugId: Number(filters.drugId) }),
                ...(filters.name && { name: filters.name }),
                ...(filters.description && { description: filters.description }),
                ...(filters.manufacturer && { manufacturer: filters.manufacturer }),
                ...(filters.minQuantity !== "" && { minQuantity: Number(filters.minQuantity) }),
                ...(filters.maxQuantity !== "" && { maxQuantity: Number(filters.maxQuantity) }),
                ...(filters.minPrice !== "" && { minPrice: Number(filters.minPrice) }),
                ...(filters.maxPrice !== "" && { maxPrice: Number(filters.maxPrice) })
            };

            const data = await filterDrugs(activeFilters);

            setDrugs(data);

        } catch (error) {
            console.error(error);
            toast.error("Failed to filter drugs");
            setDrugs([]);
        } finally {
            setLoading(false);
        }
    };

    const handleClear = () => {
        setFilters({
            drugId: "",
            name: "",
            description: "",
            manufacturer: "",
            minQuantity: "",
            maxQuantity: "",
            minPrice: "",
            maxPrice: ""
        });

        setDrugs([]);
        setSearched(false);
    };

    return (
        <div className="drug-filter-page">

            <div className="drug-filter-header">
                <div>
                    <h2>Drug Filter</h2>
                    <p>Search and filter drugs using different criteria</p>
                </div>
            </div>

            <div className="drug-filter-card">

                <div className="filter-card-title">
                    <Filter size={20} />
                    <h3>Filter Criteria</h3>
                </div>

                <div className="drug-filter-grid">

                    <div className="filter-field">
                        <label>Drug ID</label>
                        <input
                            type="number"
                            name="drugId"
                            value={filters.drugId}
                            onChange={handleChange}
                            placeholder="Enter drug ID"
                        />
                    </div>

                    <div className="filter-field">
                        <label>Drug Name</label>
                        <input
                            type="text"
                            name="name"
                            value={filters.name}
                            onChange={handleChange}
                            placeholder="Enter drug name"
                        />
                    </div>

                    <div className="filter-field">
                        <label>Description</label>
                        <input
                            type="text"
                            name="description"
                            value={filters.description}
                            onChange={handleChange}
                            placeholder="Enter description"
                        />
                    </div>

                    <div className="filter-field">
                        <label>Manufacturer</label>
                        <input
                            type="text"
                            name="manufacturer"
                            value={filters.manufacturer}
                            onChange={handleChange}
                            placeholder="Enter manufacturer"
                        />
                    </div>

                    <div className="filter-field">
                        <label>Minimum Quantity</label>
                        <input
                            type="number"
                            name="minQuantity"
                            value={filters.minQuantity}
                            onChange={handleChange}
                            placeholder="Minimum quantity"
                        />
                    </div>

                    <div className="filter-field">
                        <label>Maximum Quantity</label>
                        <input
                            type="number"
                            name="maxQuantity"
                            value={filters.maxQuantity}
                            onChange={handleChange}
                            placeholder="Maximum quantity"
                        />
                    </div>

                    <div className="filter-field">
                        <label>Minimum Price</label>
                        <input
                            type="number"
                            name="minPrice"
                            value={filters.minPrice}
                            onChange={handleChange}
                            placeholder="Minimum price"
                        />
                    </div>

                    <div className="filter-field">
                        <label>Maximum Price</label>
                        <input
                            type="number"
                            name="maxPrice"
                            value={filters.maxPrice}
                            onChange={handleChange}
                            placeholder="Maximum price"
                        />
                    </div>

                </div>

                <div className="drug-filter-actions">

                    <button
                        className="search-filter-btn"
                        onClick={handleSearch}
                        disabled={loading}
                    >
                        <Search size={18} />
                        {loading ? "Searching..." : "Search"}
                    </button>

                    <button
                        className="clear-filter-btn"
                        onClick={handleClear}
                        disabled={loading}
                    >
                        <RotateCcw size={17} />
                        Clear
                    </button>

                </div>

            </div>

            <div className="drug-filter-results">

                <div className="results-header">
                    <h3>Search Results</h3>
                    {searched && <span>{drugs.length} drugs found</span>}
                </div>

                {loading ? (
                    <p className="filter-message">Loading results...</p>
                ) : !searched ? (
                    <p className="filter-message">
                        Enter your filter criteria and click Search.
                    </p>
                ) : drugs.length === 0 ? (
                    <p className="filter-message">
                        No drugs found matching your criteria.
                    </p>
                ) : (
                    <div className="filter-table-container">
                        <table className="drug-filter-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Description</th>
                                    <th>Manufacturer</th>
                                    <th>Quantity</th>
                                    <th>Price</th>
                                </tr>
                            </thead>

                            <tbody>
                                {drugs.map(drug => (
                                    <tr key={drug.drugId}>
                                        <td>{drug.drugId}</td>
                                        <td>{drug.name}</td>
                                        <td>{drug.description}</td>
                                        <td>{drug.manufacturer}</td>
                                        <td>{drug.quantity}</td>
                                        <td>{drug.price}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

            </div>

        </div>
    );
}

export default DrugFilter;
