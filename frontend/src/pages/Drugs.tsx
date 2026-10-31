
import { Plus, Search, Pill } from "lucide-react";
import "./Drugs.css";

function Drugs() {
    return (
        <div className="drugs-page">
            <div className="page-header">
                <div>
                    <h1>Drugs</h1>
                    <p>Manage your pharmacy inventory and medications.</p>
                </div>

                <button className="add-drug-btn">
                    <Plus size={18} />
                    Add New Drug
                </button>
            </div>

            <div className="drugs-toolbar">
                <div className="drugs-search">
                    <Search size={18} />
                    <input type="text" placeholder="Search drugs..." />
                </div>
            </div>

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
                        <tr>
                            <td>1</td>
                            <td>
                                <div className="drug-name">
                                    <div className="drug-icon"><Pill size={18} /></div>
                                    Panadol
                                </div>
                            </td>
                            <td>GSK</td>
                            <td>150</td>
                            <td>$5.00</td>
                            <td><button className="action-btn">View</button></td>
                        </tr>

                        <tr>
                            <td>2</td>
                            <td>
                                <div className="drug-name">
                                    <div className="drug-icon"><Pill size={18} /></div>
                                    Brufen
                                </div>
                            </td>
                            <td>Abbott</td>
                            <td>80</td>
                            <td>$7.50</td>
                            <td><button className="action-btn">View</button></td>
                        </tr>

                        <tr>
                            <td>3</td>
                            <td>
                                <div className="drug-name">
                                    <div className="drug-icon"><Pill size={18} /></div>
                                    Augmentin
                                </div>
                            </td>
                            <td>GSK</td>
                            <td>8</td>
                            <td>$12.00</td>
                            <td><button className="action-btn">View</button></td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default Drugs;
