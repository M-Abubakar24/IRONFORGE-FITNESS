
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, logoutUser } from "../services/authService";
import api from "../services/api";
import "./MemberDashboard.css";

function formatDate(date) {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getStatusClass(status) {
  return `status-badge status-${(status || "pending").toLowerCase()}`;
}

function MemberDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subscriptionError, setSubscriptionError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        // Get logged-in member information
        const currentUser = await getCurrentUser();
        setUser(currentUser);

        // Get this member's subscriptions
        try {
          const response = await api.get("/subscriptions/my");

          setSubscriptions(response.data.subscriptions || []);
        } catch (error) {
          console.error("Subscription loading error:", error);
          setSubscriptionError(
            error.response?.data?.message ||
              "Unable to load your membership information."
          );
        }
      } catch (error) {
        logoutUser();
        navigate("/login", { replace: true });
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [navigate]);

  const handleLogout = () => {
    logoutUser();
    navigate("/login", { replace: true });
  };

  if (loading) {
    return (
      <div className="member-loading">
        Loading your dashboard...
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="member-dashboard">
      <div className="member-container">

        {/* Dashboard Header */}
        <div className="dashboard-header">
          <div>
            <h1>Welcome, {user.name}!</h1>
            <p>Welcome to your IRONFORGE member dashboard.</p>
          </div>

          <button className="logout-button" onClick={handleLogout}>
            Logout
          </button>
        </div>

        {/* Dashboard Cards */}
        <div className="dashboard-grid">

          {/* Membership */}
          <div className="dashboard-card membership-card">
            <h2>My Membership</h2>

            {subscriptionError ? (
              <p className="dashboard-muted">{subscriptionError}</p>
            ) : subscriptions.length === 0 ? (
              <>
                <p className="dashboard-muted">
                  You haven't requested a membership yet.
                </p>
                <button
                  className="dashboard-button"
                  onClick={() => navigate("/membership")}
                >
                  Explore Membership Plans
                </button>
              </>
            ) : (
              <div className="subscription-list">
                {subscriptions.map((subscription) => (
                  <div
                    className="subscription-item"
                    key={subscription._id}
                  >
                    <div className="subscription-heading">
                      <h3>
                        {subscription.planName ||
                          subscription.plan?.name ||
                          "Membership Plan"}
                      </h3>

                      <span className={getStatusClass(subscription.status)}>
                        {subscription.status}
                      </span>
                    </div>

                    <p>
                      <strong>Price:</strong>{" "}
                      {subscription.plan?.currency || "PKR"}{" "}
                      {subscription.price?.toLocaleString("en-PK")}
                    </p>

                    <p>
                      <strong>Duration:</strong>{" "}
                      {subscription.durationDays} days
                    </p>

                    <p>
                      <strong>Payment Method:</strong>{" "}
                      {subscription.paymentMethod?.replace("_", " ")}
                    </p>

                    <p>
                      <strong>Payment Status:</strong>{" "}
                      <span className={getStatusClass(subscription.paymentStatus)}>
                        {subscription.paymentStatus}
                      </span>
                    </p>

                    <p>
                      <strong>Start Date:</strong>{" "}
                      {formatDate(subscription.startsAt)}
                    </p>

                    <p>
                      <strong>Expiry Date:</strong>{" "}
                      {formatDate(subscription.expiresAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Workout Plans */}
          <div className="dashboard-card">
            <h2>Workout Plans</h2>
            <p className="dashboard-muted">
              Your personalized workout plans will appear here once assigned
              by your trainer.
            </p>
          </div>

          {/* Diet Plans */}
          <div className="dashboard-card">
            <h2>Diet Plans</h2>
            <p className="dashboard-muted">
              Your personalized diet and nutrition plans will appear here
              once assigned by your trainer.
            </p>
          </div>

        </div>

        {/* Account Details */}
        <div className="account-card">
          <h2>Account Details</h2>

          <div className="account-details">
            <p><strong>Name:</strong> {user.name}</p>
            <p><strong>Email:</strong> {user.email}</p>
            <p><strong>Phone:</strong> {user.phone || "Not provided"}</p>
            <p><strong>Role:</strong> {user.role}</p>
          </div>
        </div>

      </div>
    </div>
  );
}

export default MemberDashboard;
