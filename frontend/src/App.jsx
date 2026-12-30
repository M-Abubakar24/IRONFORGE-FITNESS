
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import About from "./pages/About";
import Programs from "./pages/Programs";
import Trainers from "./pages/Trainers";
import Membership from "./pages/Membership";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import MemberDashboard from "./pages/MemberDashboard";
import Register from "./pages/Register";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminDashboard from "./pages/AdminDashboard";
import AdminMembers from "./pages/AdminMembers";
import TrainerManagement from "./pages/TrainerManagement";
import TrainerDashboard from "./pages/TrainerDashboard";
import TrainerMembers from "./pages/TrainerMembers";
import "./index.css";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        {/* Public pages */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/programs" element={<Programs />} />
        <Route path="/trainers" element={<Trainers />} />
        <Route path="/membership" element={<Membership />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

{/* Protected member pages */}
<Route element={<ProtectedRoute allowedRoles={["member"]} />}>
  <Route
    path="/dashboard"
    element={<MemberDashboard />}
  />
</Route>

{/* Protected admin pages */}
<Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
  <Route path="/admin" element={<AdminDashboard />} />
  <Route path="/admin/members" element={<AdminMembers />} />
  <Route path="/admin/trainers" element={<TrainerManagement />} />
</Route>

{/* Protected trainer pages */}
<Route element={<ProtectedRoute allowedRoles={["trainer"]} />}>
<Route path="/trainer" element={<TrainerDashboard />} />
<Route path="/trainer/members" element={<TrainerMembers />} />
</Route>

      </Routes>

      <Footer />
    </BrowserRouter>
  );
}

export default App;
