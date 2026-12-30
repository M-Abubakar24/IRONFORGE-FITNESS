
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "./TrainerMembers.css";

function TrainerMembers() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const response = await api.get("/trainers/my-members");
        setMembers(response.data.members || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load assigned members."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMembers();
  }, []);

  if (loading) {
    return <div className="trainer-members-page">Loading members...</div>;
  }

  return (
    <div className="trainer-members-page">
      <div className="trainer-members-header">
        <div>
          <p className="trainer-members-eyebrow">IRONFORGE FITNESS</p>
          <h1>My Members</h1>
          <p>Manage and monitor your assigned gym members.</p>
        </div>

        <Link to="/trainer" className="back-dashboard-btn">
          Back to Dashboard
        </Link>
      </div>

      {error && <div className="trainer-members-error">{error}</div>}

      <div className="trainer-members-summary">
        <div className="trainer-members-stat">
          <span>Total Assigned Members</span>
          <h2>{members.length}</h2>
        </div>

        <div className="trainer-members-stat">
          <span>Active Members</span>
          <h2>{members.filter((member) => member.isActive).length}</h2>
        </div>
      </div>

      <div className="trainer-members-table-card">
        <h2>Assigned Members</h2>

        {members.length === 0 ? (
          <div className="trainer-members-empty">
            <h3>No members assigned yet</h3>
            <p>Contact your administrator to get members assigned to you.</p>
          </div>
        ) : (
          <div className="trainer-members-table-wrapper">
            <table className="trainer-members-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {members.map((member) => (
                  <tr key={member._id}>
                    <td>{member.name}</td>
                    <td>{member.email}</td>
                    <td>{member.phone || "Not provided"}</td>
                    <td>
                      <span
                        className={
                          member.isActive
                            ? "member-active-badge"
                            : "member-inactive-badge"
                        }
                      >
                        {member.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default TrainerMembers;
