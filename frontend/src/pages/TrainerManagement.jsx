
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "./TrainerManagement.css";

const emptyForm = {
  name: "",
  email: "",
  password: "",
  phone: "",
  specialization: "",
  experience: "",
  bio: "",
  profileImage: "",
};

function TrainerManagement() {
  const [trainers, setTrainers] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchTrainers = async () => {
    try {
      setError("");
      const response = await api.get("/trainers");
      setTrainers(response.data.trainers || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load trainers."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainers();
  }, []);

  const filteredTrainers = useMemo(() => {
    const value = search.toLowerCase().trim();

    return trainers.filter((trainer) =>
      trainer.name?.toLowerCase().includes(value) ||
      trainer.email?.toLowerCase().includes(value) ||
      trainer.specialization?.toLowerCase().includes(value)
    );
  }, [trainers, search]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  setSaving(true);
  setError("");
  setSuccess("");

  try {
    const payload = {
      ...formData,
      experience: Number(formData.experience),
    };

    if (editingId) {
      delete payload.password;

      await api.patch(`/trainers/admin/${editingId}`, payload);
      setSuccess("Trainer updated successfully.");
    } else {
      await api.post("/trainers/admin", payload);
      setSuccess(
        "Trainer and login account created successfully."
      );
    }

    resetForm();
    await fetchTrainers();
  } catch (err) {
    setError(
      err.response?.data?.message || "Unable to save trainer."
    );
  } finally {
    setSaving(false);
  }
};

  const handleEdit = (trainer) => {
    setEditingId(trainer._id);
    setFormData({
      name: trainer.name || "",
      email: trainer.email || "",
      password: "",
      phone: trainer.phone || "",
      specialization: trainer.specialization || "",
      experience: String(trainer.experience ?? ""),
      bio: trainer.bio || "",
      profileImage: trainer.profileImage || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleStatus = async (trainer) => {
    const action = trainer.isActive ? "deactivate" : "activate";

    if (!window.confirm(`Are you sure you want to ${action} ${trainer.name}?`)) {
      return;
    }

    try {
      setProcessingId(trainer._id);
      setError("");
      setSuccess("");

      await api.patch(`/trainers/admin/${trainer._id}/status`, {
        isActive: !trainer.isActive,
      });

      setSuccess(`Trainer ${action}d successfully.`);
      await fetchTrainers();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update trainer status."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const activeCount = trainers.filter((trainer) => trainer.isActive).length;

  return (
    <main className="trainer-management-page">
      <div className="trainer-management-container">

        <header className="trainer-management-header">
          <div>
            <span className="trainer-eyebrow">IRONFORGE ADMINISTRATION</span>
            <h1>Trainer Management<span>.</span></h1>
            <p>Manage your gym's professional fitness trainers.</p>
          </div>

          <Link to="/admin" className="trainer-back-btn">
            Back to Dashboard
          </Link>
        </header>

        {error && <div className="trainer-alert error">{error}</div>}
        {success && <div className="trainer-alert success">{success}</div>}

        <section className="trainer-stats">
          <div className="trainer-stat-card">
            <span>Total Trainers</span>
            <strong>{trainers.length}</strong>
          </div>

          <div className="trainer-stat-card">
            <span>Active Trainers</span>
            <strong>{activeCount}</strong>
          </div>

          <div className="trainer-stat-card">
            <span>Inactive Trainers</span>
            <strong>{trainers.length - activeCount}</strong>
          </div>
        </section>

        <section className="trainer-form-section">
          <h2>{editingId ? "Edit Trainer" : "Add New Trainer"}</h2>
          <p>Enter the trainer's professional information below.</p>

          <form onSubmit={handleSubmit} className="trainer-form">
            <div className="trainer-form-grid">
              <input
                name="name"
                placeholder="Full name"
                value={formData.name}
                onChange={handleChange}
                required
              />

              <input
                name="email"
                type="email"
                placeholder="Email address"
                value={formData.email}
                onChange={handleChange}
                required
              />
{!editingId && (
  <input
    name="password"
    type="password"
    placeholder="Temporary login password (minimum 8 characters)"
    value={formData.password}
    onChange={handleChange}
    minLength={8}
    autoComplete="new-password"
    required
  />
)}
              <input
                name="phone"
                placeholder="Phone number"
                value={formData.phone}
                onChange={handleChange}
              />

              <input
                name="specialization"
                placeholder="Specialization"
                value={formData.specialization}
                onChange={handleChange}
                required
              />

              <input
                name="experience"
                type="number"
                min="0"
                step="1"
                placeholder="Experience in years"
                value={formData.experience}
                onChange={handleChange}
                required
              />

              <input
                name="profileImage"
                placeholder="Profile image URL (optional)"
                value={formData.profileImage}
                onChange={handleChange}
              />
            </div>

            <textarea
              name="bio"
              placeholder="Trainer biography..."
              value={formData.bio}
              onChange={handleChange}
              rows="4"
            />

            <div className="trainer-form-actions">
              <button type="submit" disabled={saving}>
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update Trainer"
                  : "Add Trainer"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="trainer-cancel-btn"
                  onClick={resetForm}
                >
                  Cancel Editing
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="trainer-list-section">
          <div className="trainer-list-heading">
            <div>
              <h2>Registered Trainers</h2>
              <p>View and manage all trainer accounts.</p>
            </div>

            <button onClick={fetchTrainers} className="trainer-refresh-btn">
              ↻ Refresh
            </button>
          </div>

          <input
            className="trainer-search"
            placeholder="Search by name, email or specialization..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {loading ? (
            <p className="trainer-empty">Loading trainers...</p>
          ) : filteredTrainers.length === 0 ? (
            <p className="trainer-empty">No trainers found.</p>
          ) : (
            <div className="trainer-table-wrapper">
              <table className="trainer-table">
                <thead>
                  <tr>
                    <th>Trainer</th>
                    <th>Specialization</th>
                    <th>Experience</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTrainers.map((trainer) => (
                    <tr key={trainer._id}>
                      <td>
                        <div className="trainer-name-cell">
                          <div className="trainer-avatar">
                            {trainer.name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <strong>{trainer.name}</strong>
                            <small>{trainer.email}</small>
                          </div>
                        </div>
                      </td>

                      <td>{trainer.specialization}</td>
                      <td>{trainer.experience} years</td>

                      <td>
                        <span className={`trainer-status ${trainer.isActive ? "active" : "inactive"}`}>
                          {trainer.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td>
                        <div className="trainer-actions">
                          <button
                            className="trainer-edit-btn"
                            onClick={() => handleEdit(trainer)}
                          >
                            Edit
                          </button>

                          <button
                            className={trainer.isActive ? "trainer-deactivate-btn" : "trainer-activate-btn"}
                            onClick={() => handleStatus(trainer)}
                            disabled={processingId === trainer._id}
                          >
                            {processingId === trainer._id
                              ? "Updating..."
                              : trainer.isActive
                              ? "Deactivate"
                              : "Activate"}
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
      </div>
    </main>
  );
}

export default TrainerManagement;
