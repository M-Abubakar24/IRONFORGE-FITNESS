
import { useEffect, useState } from "react";
import {
  Check,
  X,
  ArrowRight,
  Crown,
  Dumbbell,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../services/api";

const planIcons = {
  basic: Dumbbell,
  pro: Zap,
  elite: Crown,
};

const Membership = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPlans = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/membership");

      if (response.data.success) {
        setPlans(response.data.plans);
      }
    } catch (err) {
      console.error("Membership plans error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load membership plans. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  return (
    <main className="membership-page">

      <section className="membership-hero">
        <span className="membership-eyebrow">
          INVEST IN YOUR STRONGER SELF
        </span>

        <h1>
          CHOOSE YOUR
          <br />
          <span>MEMBERSHIP.</span>
        </h1>

        <p>
          Find the membership that matches your goals.
          Start where you are and build toward where you want to be.
        </p>

        <a href="#membership-plans" className="membership-button">
          EXPLORE PLANS
          <ArrowRight size={19} />
        </a>
      </section>

      <section className="membership-section" id="membership-plans">

        <div className="membership-heading">
          <span className="membership-eyebrow">
            SIMPLE. FLEXIBLE. EFFECTIVE.
          </span>

          <h2>
            FIND YOUR <span>FIT.</span>
          </h2>

          <p>
            Three membership options designed to support
            different training goals and fitness journeys.
          </p>
        </div>

        {loading && (
          <p className="membership-loading">
            Loading membership plans...
          </p>
        )}

        {!loading && error && (
          <div className="membership-error">
            <p>{error}</p>
            <button
              type="button"
              className="membership-join-button"
              onClick={fetchPlans}
            >
              TRY AGAIN
              <ArrowRight size={17} />
            </button>
          </div>
        )}

        {!loading && !error && plans.length === 0 && (
          <p className="membership-loading">
            No membership plans are currently available.
          </p>
        )}

        {!loading && !error && plans.length > 0 && (
          <div className="membership-grid">

            {plans.map((plan) => {
              const Icon = planIcons[plan.slug] || Dumbbell;

              return (
                <article
                  className={`membership-card ${
                    plan.isPopular ? "membership-popular" : ""
                  }`}
                  key={plan._id}
                >
                  {plan.isPopular && (
                    <span className="membership-popular-label">
                      MOST POPULAR
                    </span>
                  )}

                  <div className="membership-icon">
                    <Icon size={28} />
                  </div>

                  <span className="membership-subtitle">
                    {plan.subtitle}
                  </span>

                  <h3>{plan.name}</h3>

                  <p className="membership-description">
                    {plan.description}
                  </p>

                  <div className="membership-price">
                    <span>{plan.currency || "PKR"}</span>
                    <strong>
                      {Number(plan.price).toLocaleString("en-PK")}
                    </strong>
                    <small>/ MONTH</small>
                  </div>

                  <Link
                    to="/register"
                    state={{ selectedPlan: plan.slug }}
                    className="membership-join-button"
                  >
                    CHOOSE {plan.name}
                    <ArrowRight size={17} />
                  </Link>

                  <div className="membership-features">
                    <h4>WHAT'S INCLUDED</h4>

                    {plan.features
                      .filter((feature) => feature.included)
                      .map((feature) => (
                        <div
                          className="membership-feature"
                          key={feature.name}
                        >
                          <Check size={17} />
                          <span>{feature.name}</span>
                        </div>
                      ))}

                    {plan.features
                      .filter((feature) => !feature.included)
                      .map((feature) => (
                        <div
                          className="membership-feature membership-disabled"
                          key={feature.name}
                        >
                          <X size={17} />
                          <span>{feature.name}</span>
                        </div>
                      ))}
                  </div>
                </article>
              );
            })}

          </div>
        )}

      </section>

      <section className="membership-cta">
        <span className="membership-eyebrow">
          YOUR FUTURE STARTS TODAY
        </span>

        <h2>
          MAKE YOUR
          <br />
          <span>MOVE.</span>
        </h2>

        <p>
          The hardest part is starting. Take the first step
          toward a stronger, healthier lifestyle.
        </p>

        <Link to="/contact" className="membership-button">
          CONTACT US
          <ArrowRight size={19} />
        </Link>
      </section>

    </main>
  );
};

export default Membership;
