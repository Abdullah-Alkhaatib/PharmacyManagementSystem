import "./Dashboard.css";
import { Pill, ClipboardList, AlertTriangle, DollarSign } from "lucide-react";
import { useEffect, useState } from "react";
import { getDrugs } from "../services/drugService";
import { getWorkOrders } from "../services/workOrderService";
import { Link } from "react-router-dom";
import { WorkOrder } from "../types/workOrderTypes";
import { Drug } from "../types/drugTypes";

function Dashboard() {
    const [drugs, setDrugs] = useState<Drug[]>([]);
    const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [drugsData, workOrdersData] = await Promise.all([
                    getDrugs(),
                    getWorkOrders(),
                ]);

                setDrugs(drugsData);
                setWorkOrders(workOrdersData);
            } catch (error) {
                console.error("Failed to load dashboard data:", error);
                setError("Failed to load dashboard data.");
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const totalDrugs = drugs.length;

    const totalWorkOrders = workOrders.length;

    const lowStock = drugs.filter(drug => drug.quantity <= 10).length;

    const lowStockDrugs = drugs.filter(drug => drug.quantity <= 10);

    const totalOrderValue = workOrders.reduce(
        (total, order) => total + order.totalPrice,
        0
    );

    const recentOrders = [...workOrders]
        .sort(
            (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime()
        )
        .slice(0, 5);

    return (
        <div className="dashboard">
            <div className="page-header">
                <div>
                    <h1>Dashboard</h1>
                    <p>Welcome back! Here's what's happening in your pharmacy.</p>
                </div>
            </div>

            {loading ? (
                <p>Loading dashboard...</p>
            ) : error ? (
                <p>{error}</p>
            ) : (
                <>
                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-icon blue">
                                <Pill size={24} />
                            </div>
                            <div>
                                <p>Total Drugs</p>
                                <h2>{totalDrugs}</h2>
                            </div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon green">
                                <ClipboardList size={24} />
                            </div>
                            <div>
                                <p>Total Work Orders</p>
                                <h2>{totalWorkOrders}</h2>
                            </div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon orange">
                                <AlertTriangle size={24} />
                            </div>
                            <div>
                                <p>Low Stock</p>
                                <h2>{lowStock}</h2>
                            </div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon purple">
                                <DollarSign size={24} />
                            </div>
                            <div>
                                <p>Total Order Value</p>
                                <h2>${totalOrderValue.toFixed(2)}</h2>
                            </div>
                        </div>
                    </div>

                    <div className="recent-orders">
                        <div className="section-header">
                            <div>
                                <h2>Low Stock Drugs</h2>
                                <p>Drugs that need restocking</p>
                            </div>

                            <Link to="/drugs">
                                <button>View All Drugs</button>
                            </Link>
                        </div>

                        <div className="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Drug ID</th>
                                        <th>Drug Name</th>
                                        <th>Manufacturer</th>
                                        <th>Available Quantity</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {lowStockDrugs.length === 0 ? (
                                        <tr>
                                            <td colSpan={4}>No low stock drugs found.</td>
                                        </tr>
                                    ) : (
                                        lowStockDrugs.map(drug => (
                                            <tr key={drug.drugId}>
                                                <td>{drug.drugId}</td>
                                                <td>{drug.name}</td>
                                                <td>{drug.manufacturer}</td>
                                                <td>
                                                    <span className="low-stock-badge">
                                                        {drug.quantity}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="recent-orders">
                        <div className="section-header">
                            <div>
                                <h2>Recent Work Orders</h2>
                                <p>Latest pharmacy orders</p>
                            </div>

                            <Link to="/work-orders">
                                <button>View All</button>
                            </Link>
                        </div>

                        <div className="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Patient Name</th>
                                        <th>Order Date</th>
                                        <th>Total Price</th>
                                        <th>Items</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {recentOrders.length === 0 ? (
                                        <tr>
                                            <td colSpan={5}>
                                                No work orders found.
                                            </td>
                                        </tr>
                                    ) : (
                                        recentOrders.map(order => (
                                            <tr key={order.workOrderId}>
                                                <td>{order.workOrderId}</td>
                                                <td>{order.patientName}</td>
                                                <td>
                                                    {new Date(order.createdAt).toLocaleDateString()}
                                                </td>
                                                <td>
                                                    ${order.totalPrice.toFixed(2)}
                                                </td>
                                                <td>{order.items.length}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

export default Dashboard;