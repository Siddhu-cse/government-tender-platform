import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AdminRoute from "./components/AdminRoute";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import BusinessProfile from "./pages/BusinessProfile";
import Dashboard from "./pages/Dashboard";
import TenderList from "./pages/TenderList";
import TenderDetails from "./pages/TenderDetails";
import SavedTenders from "./pages/SavedTenders";
import Notifications from "./pages/Notifications";
import AdminDashboard from "./pages/AdminDashboard";

import "./index.css";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<BusinessProfile />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/tenders" element={<TenderList />} />
          <Route path="/tenders/:id" element={<TenderDetails />} />
          <Route path="/saved-tenders" element={<SavedTenders />} />
          <Route path="/notifications" element={<Notifications />} />
        </Route>
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>
      </Routes>

      <Footer />
    </BrowserRouter>
  );
}

export default App;