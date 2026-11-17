
import { useState } from "react";
import { Search, RotateCcw, Filter } from "lucide-react";
import { toast } from "react-toastify";
import { filterWorkOrders } from "../services/workOrderService";
import type { WorkOrder, WorkOrderStatus } from "../types/workOrderTypes";
import "./WorkOrderFilter.css";
import { getDrugs } from "../services/drugService";
import { Drug } from "../types/drugTypes";

function WorkOrderFilter() {

    const [filters, setFilters] = useState({
        workOrderId: "",
        patientId: "",
        patientName: "",
        status: "",
        fromDate: "",
        toDate: "",
        minTotalPrice: "",
        maxTotalPrice: "",
        drugId: ""
    });
    const [drugs, setDrugs] = useState<Drug[]>([]);

    const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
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
                ...(filters.workOrderId && {
                    workOrderId: Number(filters.workOrderId)
                }),

                ...(filters.patientId && {
                    patientId: Number(filters.patientId)
                }),

                ...(filters.patientName && {
                    patientName: filters.patientName
                }),

                ...(filters.status && {
                    status: filters.status as WorkOrderStatus
                }),

                ...(filters.fromDate && {
                    fromDate: filters.fromDate
                }),

                ...(filters.toDate && {
                    toDate: filters.toDate
                }),

                ...(filters.minTotalPrice !== "" && {
                    minTotalPrice: Number(filters.minTotalPrice)
                }),

                ...(filters.maxTotalPrice !== "" && {
                    maxTotalPrice: Number(filters.maxTotalPrice)
                }),

                ...(filters.drugId && {
                    drugId: Number(filters.drugId)
                })
            };

            const data = await filterWorkOrders(activeFilters);
            setWorkOrders(data);

            const drugsData = await getDrugs();
            setDrugs(drugsData);

        } catch (error) {
            console.error(error);
            toast.error("Failed to filter work orders");
            setWorkOrders([]);
        } finally {
            setLoading(false);
        }
    };

    const handleClear = () => {
        setFilters({
            workOrderId: "",
            patientId: "",
            patientName: "",
            status: "",
            fromDate: "",
            toDate: "",
            minTotalPrice: "",
            maxTotalPrice: "",
            drugId: ""
        });

        setWorkOrders([]);
        setSearched(false);
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString();
    };

    return (
        <div className="work-order-filter-page">

            <div className="work-order-filter-header">
                <div>
                    <h2>Work Order Filter</h2>
                    <p>Search and filter work orders using different criteria</p>
                </div>
            </div>

            <div className="work-order-filter-card">

                <div className="work-order-filter-title">
                    <Filter size={20} />
                    <h3>Filter Criteria</h3>
                </div>

                <div className="work-order-filter-grid">

                    <div className="work-order-filter-field">
                        <label>Work Order ID</label>
                        <input
                            type="number"
                            name="workOrderId"
                            value={filters.workOrderId}
                            onChange={handleChange}
                            placeholder="Enter work order ID"
                        />
                    </div>

                    <div className="work-order-filter-field">
                        <label>Patient ID</label>
                        <input
                            type="number"
                            name="patientId"
                            value={filters.patientId}
                            onChange={handleChange}
                            placeholder="Enter patient ID"
                        />
                    </div>

                    <div className="work-order-filter-field">
                        <label>Patient Name</label>
                        <input
                            type="text"
                            name="patientName"
                            value={filters.patientName}
                            onChange={handleChange}
                            placeholder="Enter patient name"
                        />
                    </div>

                    <div className="work-order-filter-field">
                        <label>Status</label>
                        <select
                            name="status"
                            value={filters.status}
                            onChange={handleChange}
                        >
                            <option value="">All Statuses</option>
                            <option value="New">New</option>
                            <option value="OnWay">On Way</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Received">Received</option>
                            <option value="Cancelled">Cancelled</option>
                        </select>
                    </div>

                    <div className="work-order-filter-field">
                        <label>From Date</label>
                        <input
                            type="date"
                            name="fromDate"
                            value={filters.fromDate}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="work-order-filter-field">
                        <label>To Date</label>
                        <input
                            type="date"
                            name="toDate"
                            value={filters.toDate}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="work-order-filter-field">
                        <label>Minimum Total Price</label>
                        <input
                            type="number"
                            name="minTotalPrice"
                            value={filters.minTotalPrice}
                            onChange={handleChange}
                            placeholder="Minimum price"
                        />
                    </div>

                    <div className="work-order-filter-field">
                        <label>Maximum Total Price</label>
                        <input
                            type="number"
                            name="maxTotalPrice"
                            value={filters.maxTotalPrice}
                            onChange={handleChange}
                            placeholder="Maximum price"
                        />
                    </div>

                    <div className="work-order-filter-field">
                        <label>Drug ID</label>
                        <input
                            type="number"
                            name="drugId"
                            value={filters.drugId}
                            onChange={handleChange}
                            placeholder="Enter drug ID"
                        />
                    </div>

                </div>

                <div className="work-order-filter-actions">

                    <button
                        className="work-order-search-btn"
                        onClick={handleSearch}
                        disabled={loading}
                    >
                        <Search size={18} />
                        {loading ? "Searching..." : "Search"}
                    </button>

                    <button
                        className="work-order-clear-btn"
                        onClick={handleClear}
                        disabled={loading}
                    >
                        <RotateCcw size={17} />
                        Clear
                    </button>

                </div>

            </div>

            <div className="work-order-filter-results">

                <div className="work-order-results-header">
                    <h3>Search Results</h3>

                    {searched && (
                        <span>{workOrders.length} work orders found</span>
                    )}
                </div>

                {loading ? (
                    <p className="work-order-filter-message">
                        Loading results...
                    </p>
                ) : !searched ? (
                    <p className="work-order-filter-message">
                        Enter your filter criteria and click Search.
                    </p>
                ) : workOrders.length === 0 ? (
                    <p className="work-order-filter-message">
                        No work orders found matching your criteria.
                    </p>
                ) : (

                    <div className="work-order-filter-table-container">

                        <table className="work-order-filter-table">

                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Patient ID</th>
                                    <th>Patient Name</th>
                                    <th>Total Price</th>
                                    <th>Status</th>
                                    <th>Created At</th>
                                    <th>Items</th>
                                </tr>
                            </thead>

                            <tbody>
                                {workOrders.map(order => (
                                    <tr key={order.workOrderId}>
                                        <td>{order.workOrderId}</td>
                                        <td>{order.patientId}</td>
                                        <td>{order.patientName}</td>
                                        <td>{order.totalPrice}</td>
                                        <td>
                                            <span className={`work-order-status status-${order.status.toLowerCase()}`}>
                                                {order.status === "OnWay"
                                                    ? "On Way"
                                                    : order.status}
                                            </span>
                                        </td>
                                        <td>{formatDate(order.createdAt)}</td>
                                        <td>
                                            <div className="work-order-items">
                                                {order.items.map(item => {
                                                    const drug = drugs.find(d => d.drugId === item.drugId);

                                                    return (
                                                        <div key={item.id}>
                                                            {drug ? drug.name : `Drug #${item.drugId}`} = {item.quantity}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </td>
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

export default WorkOrderFilter;
