import "./Sidebar.css";
import { NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, Pill, ClipboardList, PlusCircle } from "lucide-react";
import navigate from "react-router-dom";

function Sidebar() {
    
    const navigate = useNavigate();

    return (
        <aside className="sidebar">
            <div onClick={() => navigate("/")} className="sidebar-logo">
                <div className="logo-icon">
                    <Pill size={25} />
                </div>

                <div>
                    <h2>PharmaCare</h2>
                    <span>Management System</span>
                </div>
            </div>

            <div className="sidebar-menu">
                <p className="menu-title">MAIN MENU</p>

                <NavLink to="/" className="sidebar-link">
                    <LayoutDashboard size={20} />
                    <span>Dashboard</span>
                </NavLink>

                <NavLink to="/drugs" className="sidebar-link">
                    <Pill size={20} />
                    <span>Drugs</span>
                </NavLink>

                <NavLink
                    to="/work-orders"
                    end
                    className="sidebar-link"
                >
                    <ClipboardList size={20} />
                    <span>Work Orders</span>
                </NavLink>

                <NavLink to="/work-orders/create" className="sidebar-link">
                    <PlusCircle size={20} />
                    <span>Create Work Order</span>
                </NavLink>
            </div>

            <div className="sidebar-footer">
                <span>Pharmacy Management</span>
                {/* <small>Version 1.0.0</small> */}
            </div>
        </aside>
    );
}

export default Sidebar;
