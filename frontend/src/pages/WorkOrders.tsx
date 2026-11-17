import "./WorkOrders.css";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getWorkOrders, deleteWorkOrder, updateWorkOrderStatus } from "../services/workOrderService";
import ViewWorkOrder from "../components/ViewWorkOrder";
import EditWorkOrder from "../components/EditWorkOrder";
import { toast } from "react-toastify";
import { WorkOrder, WorkOrderStatus } from "../types/workOrderTypes";

function WorkOrders() {

    const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedWorkOrder, setSelectedWorkOrder] = useState<WorkOrder | null>(null);
    const [editingWorkOrder, setEditingWorkOrder] = useState<WorkOrder | null>(null);
    const [searchTerm, setSearchTerm] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        const fetchWorkOrders = async () => {
            try {
                const data = await getWorkOrders();
                setWorkOrders(data);
            } catch (error) {
                console.error(error);
                setError("Failed to load work orders.");
            } finally {
                setLoading(false);
            }
        };

        fetchWorkOrders();
    }, []);

    const filteredWorkOrders = workOrders.filter((order) =>
        order.workOrderId.toString().includes(searchTerm) ||
        order.patientId.toString().includes(searchTerm) ||
        order.patientName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleDelete = async (id: number) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this work order?"
        );

        if (!confirmed) return;

        try {
            await deleteWorkOrder(id);

            setWorkOrders((currentOrders) =>
                currentOrders.filter(
                    (order) => order.workOrderId !== id
                )
            );

            toast.success("Work order deleted successfully!");
        } catch (error) {
            console.error("Failed to delete work order:", error);
            toast.error("Failed to delete work order.");
        }
    };

    const handleStatusChange = async (
        id: number,
        status: WorkOrderStatus
    ) => {
        try {
            await updateWorkOrderStatus(id, status);

            setWorkOrders((currentOrders) =>
                currentOrders.map((order) =>
                    order.workOrderId === id
                        ? { ...order, status }
                        : order
                )
            );

            toast.success("Work order status updated successfully!");
        } catch (error) {
            console.error("Failed to update work order status:", error);
            toast.error("Failed to update work order status.");
        }
    };

    return (
        <div className="work-orders-page">
            <div className="page-header">
                <div>
                    <h1>Work Orders</h1>
                    <p>Manage and track patient medication orders.</p>
                </div>

                <button
                    className="add-drug-btn"
                    onClick={() => navigate("/work-orders/create")}
                >
                    <Plus size={18} />
                    Create Work Order
                </button>
            </div>

            <div className="orders-toolbar">
                <div className="orders-search">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search work orders..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="orders-table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Patient ID</th>
                            <th>Patient Name</th>
                            <th>Created At</th>
                            <th>Total Price</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={7}>Loading work orders...</td>
                            </tr>
                        ) : error ? (
                            <tr>
                                <td colSpan={7}>{error}</td>
                            </tr>
                        ) : workOrders.length === 0 ? (
                            <tr>
                                <td colSpan={7}>No work orders found.</td>
                            </tr>
                        ) : filteredWorkOrders.length === 0 ? (
                            <tr>
                                <td colSpan={7}>No matching work orders found.</td>
                            </tr>
                        ) : (
                            filteredWorkOrders.map((order) => (
                                <tr key={order.workOrderId}>
                                    <td>{order.workOrderId}</td>
                                    <td>{order.patientId}</td>
                                    <td>{order.patientName}</td>
                                    <td>
                                        {new Date(order.createdAt).toLocaleDateString()}
                                    </td>
                                    <td>${order.totalPrice.toFixed(2)}</td>
                                    <td>
                                        <select
                                            className={`status-select status-${order.status.toLowerCase()}`}
                                            value={order.status}
                                            onChange={(e) =>
                                                handleStatusChange(
                                                    order.workOrderId,
                                                    e.target.value as WorkOrderStatus
                                                )
                                            }
                                            disabled={
                                                order.status === "Cancelled" ||
                                                order.status === "Delivered" ||
                                                order.status === "Received"
                                            }
                                        >
                                            <option value="New">New</option>
                                            <option value="OnWay">On Way</option>
                                            <option value="Delivered">Delivered</option>
                                            <option value="Received">Received</option>
                                            <option value="Cancelled">Cancelled</option>
                                        </select>
                                    </td>
                                    <td>
                                        <div className="order-actions">
                                            <button
                                                className="order-view-btn"
                                                onClick={() => setSelectedWorkOrder(order)}
                                            >
                                                View
                                            </button>

                                            {!["Cancelled", "Delivered", "Received"].includes(order.status) && (
                                                <button
                                                    className="order-edit-btn"
                                                    onClick={() => setEditingWorkOrder(order)}
                                                >
                                                    <Pencil size={14} />
                                                    Edit
                                                </button>
                                            )}

                                            {order.status !== "Cancelled" && (
                                                <button
                                                    className="order-delete-btn"
                                                    onClick={() => handleDelete(order.workOrderId)}
                                                >
                                                    <Trash2 size={14} />
                                                    Delete
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {selectedWorkOrder && (
                <ViewWorkOrder
                    workOrder={selectedWorkOrder}
                    onClose={() => setSelectedWorkOrder(null)}
                />
            )}

            {editingWorkOrder && (
                <EditWorkOrder
                    workOrder={editingWorkOrder}
                    onClose={() => setEditingWorkOrder(null)}
                    onWorkOrderUpdated={(updatedWorkOrder) => {
                        setWorkOrders((currentOrders) =>
                            currentOrders.map((order) =>
                                order.workOrderId === updatedWorkOrder.workOrderId
                                    ? updatedWorkOrder
                                    : order
                            )
                        );
                    }}
                />
            )}

        </div>
    );
}

export default WorkOrders;
