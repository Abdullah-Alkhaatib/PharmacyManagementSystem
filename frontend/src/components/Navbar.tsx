
import { Bell, Search } from "lucide-react";

function Navbar() {
    return (
        <header className="navbar">
            <div className="navbar-search">
                <Search size={19} />
                <input type="text" placeholder="Search anything..." />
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
