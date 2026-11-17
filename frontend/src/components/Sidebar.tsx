
import "./Sidebar.css";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { LayoutDashboard, Pill, ClipboardList, PlusCircle, Filter, ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";

function Sidebar() {

    const navigate = useNavigate();
    const location = useLocation();

    const [filtersOpen, setFiltersOpen] = useState(false);

    // Open Filters automatically when visiting one of its pages
    useEffect(() => {
        if (
            location.pathname === "/drug-filter" ||
            location.pathname === "/work-order-filter"
        ) {
            setFiltersOpen(true);
        }
    }, [location.pathname]);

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

                {/* Filters Menu */}
                <button
                    className="sidebar-link filters-toggle"
                    onClick={() => setFiltersOpen(!filtersOpen)}
                    aria-expanded={filtersOpen}
                >
                    <Filter size={20} />
                    <span>Filters</span>

                    <ChevronDown
                        size={18}
                        className={`filters-arrow ${filtersOpen ? "open" : ""}`}
                    />
                </button>

                {filtersOpen && (
                    <div className="filters-submenu">

                        <NavLink to="/drug-filter" className="sidebar-link">
                            <Pill size={18} />
                            <span>Drug Filter</span>
                        </NavLink>

                        <NavLink to="/work-order-filter" className="sidebar-link">
                            <ClipboardList size={18} />
                            <span>Work Order Filter</span>
                        </NavLink>

                    </div>
                )}

            </div>

            <div className="sidebar-footer">
                <span>Pharmacy Management</span>
            </div>

        </aside>
    );
}

export default Sidebar;
