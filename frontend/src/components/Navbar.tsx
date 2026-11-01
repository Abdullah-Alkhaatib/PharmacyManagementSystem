
import { Bell, Search } from "lucide-react";
import "./Navbar.css";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getWorkOrders, WorkOrder } from "../services/workOrderService";

function Navbar() {
    const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [showResults, setShowResults] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {
        const fetchWorkOrders = async () => {
            try {
                const data = await getWorkOrders();
                setWorkOrders(data);
            } catch (error) {
                console.error("Failed to load work orders:", error);
            }
        };

        fetchWorkOrders();
    }, []);

    const filteredOrders = workOrders.filter((order) =>
        order.workOrderId.toString().includes(searchTerm) ||
        order.patientId.toString().includes(searchTerm) ||
        order.patientName.toLowerCase().includes(searchTerm.toLowerCase())
    );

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
                    placeholder="Search work orders..."
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setShowResults(true);
                    }}
                    onFocus={() => setShowResults(true)}
                />

                {showResults && searchTerm.trim() !== "" && (
                    <div className="search-results">
                        {filteredOrders.length > 0 ? (
                            filteredOrders.map((order) => (
                                <div
                                    key={order.workOrderId}
                                    className="search-result-item"
                                    onClick={handleSelectOrder}
                                >
                                    <strong>Order {order.workOrderId}</strong>
                                    <span>{order.patientName}</span>
                                    <small>Patient ID: {order.patientId}</small>
                                </div>
                            ))
                        ) : (
                            <div className="no-search-results">
                                No work orders found.
                            </div>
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
