import "./Dashboard.css";
import {
    Pill,
    ClipboardList,
    AlertTriangle,
    DollarSign,
} from "lucide-react";

function Dashboard() {
    return (
        <div className="dashboard">
            <div className="page-header">
                <div>
                    <h1>Dashboard</h1>
                    <p>Welcome back! Here's what's happening in your pharmacy.</p>
                </div>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon blue">
                        <Pill size={24} />
                    </div>
                    <div>
                        <p>Total Drugs</p>
                        <h2>120</h2>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon green">
                        <ClipboardList size={24} />
                    </div>
                    <div>
                        <p>Total Work Orders</p>
                        <h2>85</h2>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon orange">
                        <AlertTriangle size={24} />
                    </div>
                    <div>
                        <p>Low Stock</p>
                        <h2>12</h2>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon purple">
                        <DollarSign size={24} />
                    </div>
                    <div>
                        <p>Total Revenue</p>
                        <h2>$4,250</h2>
                    </div>
                </div>
            </div>


            <div className="recent-orders">
                <div className="section-header">
                    <div>
                        <h2>Recent Work Orders</h2>
                        <p>Latest pharmacy orders</p>
                    </div>

                    <button>View All</button>
                </div>

                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Patient Name</th>
                                <th>Order Date</th>
                                <th>Total Price</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr>
                                <td>#WO-001</td>
                                <td>Ahmad Ali</td>
                                <td>31 Oct 2026</td>
                                <td>$45.00</td>
                                <td><span className="status completed">Completed</span></td>
                            </tr>

                            <tr>
                                <td>#WO-002</td>
                                <td>Mohammad Sami</td>
                                <td>30 Oct 2026</td>
                                <td>$28.50</td>
                                <td><span className="status pending">Pending</span></td>
                            </tr>

                            <tr>
                                <td>#WO-003</td>
                                <td>Omar Khaled</td>
                                <td>29 Oct 2026</td>
                                <td>$62.00</td>
                                <td><span className="status completed">Completed</span></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>


        </div>
    );
}

export default Dashboard;
