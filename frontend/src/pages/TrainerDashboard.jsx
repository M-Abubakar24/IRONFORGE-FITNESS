
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { logoutUser } from "../services/authService";
import "./TrainerDashboard.css";

function TrainerDashboard() {
  const [trainer, setTrainer] = useState(null);
  const [memberCount, setMemberCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
  const fetchDashboardData = async () => {
    try {
      const [profileResponse, membersResponse] = await Promise.all([
        api.get("/trainers/me"),
        api.get("/trainers/my-members"),
      ]);

      setTrainer(profileResponse.data.trainer);
      setMemberCount(membersResponse.data.count || 0);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load trainer dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  fetchDashboardData();
}, []);

  const handleLogout = () => {
    logoutUser();
    navigate("/login");
  };

  if (loading) return <div className="trainer-dashboard">Loading profile...</div>;

  if (error) {
    return <div className="trainer-dashboard error-message">{error}</div>;
  }

  return (
    <div className="trainer-dashboard">
      <div className="trainer-dashboard-header">
        <div>
          <p className="trainer-eyebrow">IRONFORGE FITNESS</p>
          <h1>Trainer Dashboard</h1>
          <p>Welcome back, {trainer?.name}</p>
        </div>

        <button onClick={handleLogout} className="trainer-logout-btn">
          Logout
        </button>
      </div>

      <div className="trainer-profile-card">
        <div className="trainer-avatar">
          {trainer?.name?.charAt(0).toUpperCase()}
        </div>

        <div className="trainer-profile-info">
  <h2>{trainer?.name}</h2>

  <div className="trainer-profile-badges">
    <span className="trainer-specialization-badge">
      ✦ {trainer?.specialization}
    </span>

    <span className={`trainer-status-badge ${
      trainer?.isActive ? "active" : "inactive"
    }`}>
      <span className="status-dot"></span>
      {trainer?.isActive ? "Active Trainer" : "Inactive Trainer"}
    </span>
  </div>
</div>
      </div>
<div className="trainer-stats-grid">
  <div className="trainer-stat-card">
    <span>Assigned Members</span>
    <h2>{memberCount}</h2>

    <button
      onClick={() => navigate("/trainer/members")}
      className="trainer-view-members-btn"
    >
      View My Members →
    </button>
  </div>
</div>
      <div className="trainer-details-grid">
        <div className="trainer-detail-card">
          <span>Email</span>
          <h3>{trainer?.email}</h3>
        </div>

        <div className="trainer-detail-card">
          <span>Phone</span>
          <h3>{trainer?.phone || "Not provided"}</h3>
        </div>

        <div className="trainer-detail-card">
          <span>Experience</span>
          <h3>{trainer?.experience} Years</h3>
        </div>

        <div className="trainer-detail-card">
          <span>Specialization</span>
          <h3>{trainer?.specialization}</h3>
        </div>
      </div>

      <div className="trainer-bio-card">
        <h2>I am a certified Yoga Trainer with 10 years of experience helping individuals improve their physical fitness, flexibility, balance, and mental well-being. My training approach focuses on personalized guidance, proper techniques, and mindful movement to help members achieve their fitness goals. I believe fitness is not just about physical strength but also about building a healthy mind and lifestyle.</h2>
        <p>{trainer?.bio || "No biography added yet."}</p>
      </div>
    </div>
  );
}

export default TrainerDashboard;
