
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "./AdminDashboard.css";

function AdminDashboard() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState("");
  const [notice, setNotice] = useState("");

  // Fetch all membership subscriptions
  const fetchSubscriptions = async () => {
    try {
      setError("");

      const response = await api.get("/subscriptions/admin/all");

      setSubscriptions(response.data.subscriptions || []);
    } catch (err) {
      console.error("Dashboard fetch error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load membership requests."
      );
    } finally {
      setLoading(false);
    }
  };

  // Approve or reject membership requests
  const handleReview = async (subscription, action) => {
    if (subscription.status !== "pending") return;

    const message =
      action === "approve"
        ? "Have you actually received and verified this payment? Approve membership?"
        : "Are you sure you want to reject this membership request?";

    if (!window.confirm(message)) return;

    setProcessingId(subscription._id);
    setError("");
    setNotice("");

    try {
      const payload =
        action === "approve"
          ? {
              action: "approve",
              paymentVerified: true,
            }
          : {
              action: "reject",
            };

      const response = await api.patch(
        `/subscriptions/admin/${subscription._id}/review`,
        payload
      );

      setNotice(
        response.data.message ||
        "Membership request updated successfully."
      );

      await fetchSubscriptions();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update membership request."
      );
    } finally {
      setProcessingId("");
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  // Dashboard statistics
  const pendingCount = subscriptions.filter(
    (item) => item.status === "pending"
  ).length;

  const activeCount = subscriptions.filter(
    (item) => item.status === "active"
  ).length;

  const totalRevenue = subscriptions
    .filter((item) => item.paymentStatus === "paid")
    .reduce(
      (total, item) => total + Number(item.price || 0),
      0
    );

  // Format dates
  const formatDate = (date) => {
    if (!date) return "Not started";

    return new Date(date).toLocaleDateString("en-PK", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <main className="admin-page">
      <div className="admin-container">

        {/* Header */}
        <section className="admin-header">
          <div>
            <span className="admin-eyebrow">
              IRONFORGE MANAGEMENT
            </span>

            <h1>
              Admin Dashboard<span>.</span>
            </h1>

            <p>
              Manage your gym, members and subscriptions.
            </p>
          </div>

          {/* Header Actions */}
          <div className="admin-header-actions">
            <Link
              to="/admin/members"
              className="admin-manage-members-btn"
            >
              <span>♙</span>
              Manage Members
            </Link>
<Link to="/admin/trainers" className="admin-manage-members-btn">
  Manage Trainers
</Link>
            <button
              className="admin-refresh-btn"
              onClick={fetchSubscriptions}
              disabled={loading || Boolean(processingId)}
            >
              ↻ Refresh Data
            </button>
          </div>
        </section>

        {/* Notifications */}
        {notice && (
          <div className="admin-success">
            {notice}
          </div>
        )}

        {error && (
          <div className="admin-error">
            {error}
          </div>
        )}

        {/* Statistics */}
        <section className="admin-stats">

          <div className="admin-stat-card">
            <div className="stat-icon">▣</div>

            <div>
              <p>Total Requests</p>
              <h2>{subscriptions.length}</h2>
              <span>All membership applications</span>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="stat-icon pending-icon">◷</div>

            <div>
              <p>Pending Requests</p>
              <h2>{pendingCount}</h2>
              <span>Awaiting review</span>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="stat-icon active-icon">✓</div>

            <div>
              <p>Active Members</p>
              <h2>{activeCount}</h2>
              <span>Active subscriptions</span>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="stat-icon revenue-icon">₨</div>

            <div>
              <p>Collected Revenue</p>
              <h2>
                PKR {totalRevenue.toLocaleString("en-PK")}
              </h2>
              <span>Based on paid subscriptions</span>
            </div>
          </div>

        </section>

        {/* Membership Requests */}
        <section className="admin-content-card">

          <div className="admin-section-header">
            <div>
              <span className="admin-eyebrow">
                MEMBERSHIP MANAGEMENT
              </span>

              <h2>Membership Requests</h2>

              <p>
                Review and monitor member subscriptions.
              </p>
            </div>

            <span className="request-count">
              {subscriptions.length} Requests
            </span>
          </div>

          {loading && (
            <div className="admin-message">
              Loading membership requests...
            </div>
          )}

          {!loading && !error && subscriptions.length === 0 && (
            <div className="admin-message">
              No membership requests found.
            </div>
          )}

          {!loading && subscriptions.length > 0 && (
            <div className="admin-table-wrapper">
              <table className="admin-table">

                <thead>
                  <tr>
                    <th>MEMBER</th>
                    <th>PLAN</th>
                    <th>AMOUNT</th>
                    <th>PAYMENT</th>
                    <th>STATUS</th>
                    <th>START DATE</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {subscriptions.map((subscription) => (
                    <tr key={subscription._id}>

                      {/* Member */}
                      <td>
                        <div className="admin-member">
                          <div className="member-avatar">
                            {subscription.user?.name
                              ?.charAt(0)
                              .toUpperCase() || "M"}
                          </div>

                          <div>
                            <strong>
                              {subscription.user?.name || "Unknown Member"}
                            </strong>

                            <span>
                              {subscription.user?.email || "No email"}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Plan */}
                      <td>
                        <span className="plan-name">
                          {subscription.planName}
                        </span>
                      </td>

                      {/* Amount */}
                      <td className="amount-cell">
                        PKR{" "}
                        {Number(subscription.price || 0).toLocaleString("en-PK")}
                      </td>

                      {/* Payment */}
                      <td>
                        <span className="payment-method">
                          {subscription.paymentMethod?.replace("_", " ")}
                        </span>

                        <span
                          className={`payment-status ${subscription.paymentStatus}`}
                        >
                          {subscription.paymentStatus}
                        </span>
                      </td>

                      {/* Subscription Status */}
                      <td>
                        <span
                          className={`status-badge ${subscription.status}`}
                        >
                          {subscription.status}
                        </span>
                      </td>

                      {/* Start Date */}
                      <td>
                        {formatDate(subscription.startsAt)}
                      </td>

                      {/* Actions */}
                      <td>
                        {subscription.status === "pending" ? (
                          <div className="admin-actions">

                            <button
                              className="approve-btn"
                              disabled={Boolean(processingId)}
                              onClick={() =>
                                handleReview(subscription, "approve")
                              }
                            >
                              {processingId === subscription._id
                                ? "Processing..."
                                : "Approve"}
                            </button>

                            <button
                              className="reject-btn"
                              disabled={Boolean(processingId)}
                              onClick={() =>
                                handleReview(subscription, "reject")
                              }
                            >
                              Reject
                            </button>

                          </div>
                        ) : (
                          <span className="no-action">
                            Reviewed
                          </span>
                        )}
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}

        </section>

        {/* Footer */}
        <footer className="admin-footer">
          <span>IRONFORGE FITNESS CLUB</span>

          <span>
            FORGED BY DISCIPLINE. BUILT FOR STRENGTH.
          </span>
        </footer>

      </div>
    </main>
  );
}

export default AdminDashboard;
