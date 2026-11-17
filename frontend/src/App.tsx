
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import Drugs from "./pages/Drugs";
import WorkOrders from "./pages/WorkOrders";
import CreateWorkOrder from "./pages/CreateWorkOrder";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import DrugFilter from "./pages/DrugFilter";
import WorkOrderFilter from "./pages/WorkOrderFilter";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <div className="app-container">
        <Sidebar />

        <div className="main-content">
          <Navbar />

          <ToastContainer
            position="top-right"
            autoClose={3000}
            theme="colored"
          />

          <main className="page-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/drugs" element={<Drugs />} />
              <Route path="/work-orders" element={<WorkOrders />} />
              <Route
                path="/work-orders/create"
                element={<CreateWorkOrder />}
              />
              <Route path="/drug-filter" element={<DrugFilter />} />
              <Route path="/work-order-filter" element={<WorkOrderFilter />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
