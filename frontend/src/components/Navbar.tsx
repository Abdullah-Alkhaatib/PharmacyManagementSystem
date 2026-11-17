
import "./Navbar.css";
import { Bell, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getWorkOrders } from "../services/workOrderService";
import { getDrugs } from "../services/drugService";
import { WorkOrder } from "../types/workOrderTypes";
import { Drug } from "../types/drugTypes";

function Navbar() {
    const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
    const [drugs, setDrugs] = useState<Drug[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [showResults, setShowResults] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [ordersData, drugsData] = await Promise.all([
                    getWorkOrders(),
                    getDrugs()
                ]);

                setWorkOrders(ordersData);
                setDrugs(drugsData);
            } catch (error) {
                console.error("Failed to load search data:", error);
            }
        };

        fetchData();
    }, []);

    const filteredDrugs = drugs.filter((drug) =>
        drug.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        drug.drugId.toString().includes(searchTerm) ||
        drug.manufacturer.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredOrders = workOrders.filter((order) =>
        order.workOrderId.toString().includes(searchTerm) ||
        order.patientId.toString().includes(searchTerm) ||
        order.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.items.some((item) => {
            const drug = drugs.find((d) => d.drugId === item.drugId);
            return drug?.name.toLowerCase().includes(searchTerm.toLowerCase());
        })
    );

    const handleSelectDrug = () => {
        navigate("/drugs");
        setSearchTerm("");
        setShowResults(false);
    };

    const handleSelectOrder = () => {
        navigate("/work-orders");
        setSearchTerm("");
        setShowResults(false);
    };

    return (
        <header className="navbar">
            <div className="navbar-search">
                <Search size={19} />

                <input
                    type="text"
                    placeholder="Search drugs, orders, patients..."
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setShowResults(true);
                    }}
                    onFocus={() => setShowResults(true)}
                />

                {showResults && searchTerm.trim() !== "" && (
                    <div className="search-results">
                        {filteredDrugs.length === 0 && filteredOrders.length === 0 ? (
                            <div className="no-search-results">
                                No results found.
                            </div>
                        ) : (
                            <>
                                {filteredDrugs.length > 0 && (
                                    <div className="search-section-title">
                                        Drugs
                                    </div>
                                )}

                                {filteredDrugs.map((drug) => (
                                    <div
                                        key={`drug-${drug.drugId}`}
                                        className="search-result-item"
                                        onClick={handleSelectDrug}
                                    >
                                        <strong>{drug.name}</strong>
                                        <span>Drug ID: {drug.drugId}</span>
                                        <small>Manufacturer: {drug.manufacturer}</small>
                                    </div>
                                ))}

                                {filteredOrders.length > 0 && (
                                    <div className="search-section-title">
                                        Work Orders
                                    </div>
                                )}

                                {filteredOrders.map((order) => (
                                    <div
                                        key={`order-${order.workOrderId}`}
                                        className="search-result-item"
                                        onClick={handleSelectOrder}
                                    >
                                        <strong>Order {order.workOrderId}</strong>
                                        <span>{order.patientName}</span>
                                        <small>Patient ID: {order.patientId}</small>
                                    </div>
                                ))}
                            </>
                        )}
                    </div>
                )}
            </div>

            <div className="navbar-actions">
                <button className="notification-btn">
                    <Bell size={20} />
                    <span className="notification-dot"></span>
                </button>

                <div className="user-profile">
                    <div className="user-avatar">A</div>

                    <div className="user-info">
                        <h4>Administrator</h4>
                        <span>Pharmacy Manager</span>
                    </div>
                </div>
            </div>
        </header>
    );
}

export default Navbar;
