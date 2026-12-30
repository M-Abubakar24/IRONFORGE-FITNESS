
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "./AdminMembers.css";

function AdminMembers() {
  const [members, setMembers] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [trainerSelections, setTrainerSelections] = useState({});
  const [assigningId, setAssigningId] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedMember, setSelectedMember] = useState(null);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState("");

  // Fetch all registered members
  const fetchMembers = async () => {
    try {
      setError("");
      const response = await api.get("/users/admin/all");
      setMembers(response.data.members || []);
    } catch (err) {
      console.error("Fetch members error:", err);
      setError(
        err.response?.data?.message || "Unable to load members."
      );
    } finally {
      setLoading(false);
    }
  };
const fetchTrainers = async () => {
  try {
    const response = await api.get("/trainers");

    setTrainers(
      (response.data.trainers || []).filter(
        (trainer) => trainer.isActive
      )
    );
  } catch (err) {
    console.error("Fetch trainers error:", err);
    setError("Unable to load trainers.");
  }
};
useEffect(() => {
    fetchMembers();
    fetchTrainers();
  }, []);

  // Search members
  const filteredMembers = useMemo(() => {
    const value = search.toLowerCase().trim();

    return members.filter((member) =>
      member.name?.toLowerCase().includes(value) ||
      member.email?.toLowerCase().includes(value)
    );
  }, [members, search]);

  // Fetch one member's details and subscriptions
  const viewMember = async (id) => {
    try {
      setDetailsLoading(true);
      setSelectedMember(null);
      setSubscriptions([]);

      const response = await api.get(`/users/admin/${id}`);

      setSelectedMember(response.data.member);
      setSubscriptions(response.data.subscriptions || []);
    } catch (err) {
      console.error("Member details error:", err);
      setError(
        err.response?.data?.message || "Unable to load member details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  // Activate or deactivate a member
  const toggleMemberStatus = async (member) => {
    const action = member.isActive ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${member.name}'s account?`
    );

    if (!confirmed) return;

    try {
      setProcessingId(member._id);

      const response = await api.patch(
        `/users/admin/${member._id}/status`,
        { isActive: !member.isActive }
      );

      const updatedMember = response.data.member;

      setMembers((previous) =>
        previous.map((item) =>
          item._id === member._id
            ? updatedMember
            : item
        )
      );

      if (selectedMember?._id === member._id) {
        setSelectedMember(updatedMember);
      }
    } catch (err) {
      console.error("Update member status error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to update member status."
      );
    } finally {
      setProcessingId(null);
    }
  };
const assignTrainer = async (member) => {
  const trainerId = trainerSelections[member._id] ?? "";

  if (!trainerId) {
    setError("Please select a trainer first.");
    return;
  }

  try {
    setAssigningId(member._id);
    setError("");

    const response = await api.patch(
      `/users/admin/${member._id}/assign-trainer`,
      { trainerId }
    );

    const updatedMember = response.data.member;

    setMembers((previous) =>
      previous.map((item) =>
        item._id === member._id ? updatedMember : item
      )
    );

    setError("");
    alert("Trainer assigned successfully!");
  } catch (err) {
    console.error("Assign trainer error:", err);
    setError(
      err.response?.data?.message || "Unable to assign trainer."
    );
  } finally {
    setAssigningId(null);
  }
};
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const activeCount = members.filter((m) => m.isActive).length;
  const inactiveCount = members.length - activeCount;

  return (
    <main className="members-page">
      <div className="members-container">

        <div className="members-header">
          <div>
            <p className="members-eyebrow">IRONFORGE ADMINISTRATION</p>
            <h1>Member Management<span>.</span></h1>
            <p>Manage your registered gym members and their accounts.</p>
          </div>

          <div className="members-header-actions">
            <button
              className="members-refresh-btn"
              onClick={fetchMembers}
              disabled={loading}
            >
              ↻ Refresh
            </button>

            <Link to="/admin" className="members-back-btn">
              Back to Dashboard
            </Link>
          </div>
        </div>

        {error && (
          <div className="members-error">
            {error}
            <button onClick={() => setError("")}>×</button>
          </div>
        )}

        <div className="members-stats">
          <div className="members-stat-card">
            <span>Total Members</span>
            <h2>{members.length}</h2>
          </div>

          <div className="members-stat-card">
            <span>Active Members</span>
            <h2>{activeCount}</h2>
          </div>

          <div className="members-stat-card">
            <span>Inactive Members</span>
            <h2>{inactiveCount}</h2>
          </div>
        </div>

        <section className="members-table-section">
          <div className="members-section-heading">
            <div>
              <h2>Registered Members</h2>
              <p>View and manage all gym accounts.</p>
            </div>

            <span className="members-count">
              {filteredMembers.length} Members
            </span>
          </div>

          <div className="members-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search by member name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading ? (
            <p className="members-message">Loading members...</p>
          ) : filteredMembers.length === 0 ? (
            <p className="members-message">No members found.</p>
          ) : (
            <div className="members-table-wrapper">
              <table className="members-table">
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Phone</th>
                    <th>Joined</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredMembers.map((member) => (
                    <tr key={member._id}>
                      <td>
                        <div className="member-name-cell">
                          <div className="member-avatar">
                            {member.name?.charAt(0).toUpperCase()}
                          </div>

                          <div>
                            <strong>{member.name}</strong>
                            <small>{member.email}</small>
                          </div>
                        </div>
                      </td>

                      <td>{member.phone || "Not provided"}</td>

                      <td>{formatDate(member.createdAt)}</td>

                      <td>
                        <span
                          className={`member-status ${
                            member.isActive ? "active" : "inactive"
                          }`}
                        >
                          {member.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td>
                        <div className="member-actions">
  <button
    className="member-view-btn"
    onClick={() => viewMember(member._id)}
  >
    View
  </button>

  <button
    className={`member-toggle-btn ${
      member.isActive ? "deactivate" : "activate"
    }`}
    onClick={() => toggleMemberStatus(member)}
    disabled={processingId === member._id}
  >
    {processingId === member._id
      ? "Updating..."
      : member.isActive
      ? "Deactivate"
      : "Activate"}
  </button>

  <select
    className="assign-trainer-select"
    value={
      trainerSelections[member._id] ??
      (typeof member.assignedTrainer === "object"
        ? member.assignedTrainer?._id
        : member.assignedTrainer) ??
      ""
    }
    onChange={(e) =>
      setTrainerSelections((previous) => ({
        ...previous,
        [member._id]: e.target.value,
      }))
    }
  >
    <option value="">Select Trainer</option>

    {trainers.map((trainer) => (
      <option key={trainer._id} value={trainer._id}>
        {trainer.name} - {trainer.specialization}
      </option>
    ))}
  </select>

  <button
    className="assign-trainer-btn"
    onClick={() => assignTrainer(member)}
    disabled={assigningId === member._id}
  >
    {assigningId === member._id
      ? "Assigning..."
      : "Assign Trainer"}
  </button>
</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {(detailsLoading || selectedMember) && (
          <section className="member-details-section">
            {detailsLoading ? (
              <p className="members-message">Loading member details...</p>
            ) : (
              <>
                <div className="member-details-heading">
                  <div>
                    <p className="members-eyebrow">MEMBER PROFILE</p>
                    <h2>{selectedMember.name}</h2>
                    <p>{selectedMember.email}</p>
                  </div>

                  <button
                    className="member-close-btn"
                    onClick={() => {
                      setSelectedMember(null);
                      setSubscriptions([]);
                    }}
                  >
                    Close ×
                  </button>
                </div>

                <div className="member-profile-grid">
                  <div>
                    <span>Phone</span>
                    <strong>{selectedMember.phone || "Not provided"}</strong>
                  </div>

                  <div>
                    <span>Account Status</span>
                    <strong>
                      {selectedMember.isActive ? "Active" : "Inactive"}
                    </strong>
                  </div>

                  <div>
                    <span>Registration Date</span>
                    <strong>{formatDate(selectedMember.createdAt)}</strong>
                  </div>

                  <div>
                    <span>Role</span>
                    <strong>{selectedMember.role}</strong>
                  </div>
                </div>

                <h3 className="member-subscriptions-title">
                  Membership History
                </h3>

                {subscriptions.length === 0 ? (
                  <p className="members-message">
                    This member has no subscription records.
                  </p>
                ) : (
                  <div className="members-table-wrapper">
                    <table className="members-table">
                      <thead>
                        <tr>
                          <th>Plan</th>
                          <th>Price</th>
                          <th>Payment Method</th>
                          <th>Payment Status</th>
                          <th>Subscription Status</th>
                          <th>Expiry Date</th>
                        </tr>
                      </thead>

                      <tbody>
                        {subscriptions.map((subscription) => (
                          <tr key={subscription._id}>
                            <td>{subscription.planName}</td>
                            <td>
                              PKR {subscription.price?.toLocaleString()}
                            </td>
                            <td>{subscription.paymentMethod || "N/A"}</td>
                            <td>{subscription.paymentStatus || "N/A"}</td>
                            <td>{subscription.status}</td>
                            <td>{formatDate(subscription.expiresAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </section>
        )}

      </div>
    </main>
  );
}

export default AdminMembers;
