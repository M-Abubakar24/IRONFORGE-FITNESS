
import { useEffect, useState } from "react";
import "./Trainers.css";
import {
  ArrowRight,
  Award,
  Dumbbell,
  X,
  CheckCircle2,
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../services/api";

const Trainers = () => {
  const [trainers, setTrainers] = useState([]);
  const [selectedTrainer, setSelectedTrainer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTrainers = async () => {
      try {
        const response = await api.get("/trainers/public");
        setTrainers(response.data.trainers || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load trainers."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTrainers();
  }, []);

  const getExperience = (experience) => {
    return `${experience}+ YEARS`;
  };

  const getInitials = (name) => {
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  return (
    <main className="trainers-page">
      {/* HERO SECTION */}
      <section className="trainers-hero">
        <div className="trainers-hero-content">
          <span className="trainers-eyebrow">
            MEET THE PEOPLE BEHIND YOUR PROGRESS
          </span>

          <h1>
            TRAIN WITH THE
            <br />
            <span>BEST.</span> BECOME YOUR BEST.
          </h1>

          <p>
            Great results start with great guidance. Meet the
            coaches dedicated to helping you build strength,
            confidence, and consistency.
          </p>

          <a href="#our-trainers" className="trainers-primary-btn">
            MEET OUR TRAINERS
            <ArrowRight size={19} />
          </a>
        </div>

        <div className="trainers-hero-stats">
          <div>
            <strong>01</strong>
            <span>EXPERT GUIDANCE</span>
          </div>
          <div>
            <strong>02</strong>
            <span>PERSONAL APPROACH</span>
          </div>
          <div>
            <strong>03</strong>
            <span>REAL PROGRESS</span>
          </div>
        </div>
      </section>

      {/* TRAINERS SECTION */}
      <section className="trainers-section" id="our-trainers">
        <div className="trainers-heading">
          <span className="trainers-eyebrow">OUR FITNESS EXPERTS</span>

          <h2>
            MEET YOUR <span>COACHES.</span>
          </h2>

          <p>
            Experienced professionals. Individual guidance.
            One shared commitment to helping you get stronger.
          </p>
        </div>

        {loading && (
          <p className="trainers-message">Loading our trainers...</p>
        )}

        {error && (
          <p className="trainers-message trainers-error">{error}</p>
        )}

        {!loading && !error && trainers.length === 0 && (
          <p className="trainers-message">
            Our trainers will be listed here soon. Please check back!
          </p>
        )}

        {!loading && !error && trainers.length > 0 && (
          <div className="trainers-grid">
            {trainers.map((trainer) => (
              <article className="trainer-card" key={trainer._id}>
                <div className="trainer-image-wrapper">
                  {trainer.profileImage ? (
                    <img
                      src={trainer.profileImage}
                      alt={`${trainer.name} fitness trainer`}
                      loading="lazy"
                    />
                  ) : (
                    <div className="trainer-image-placeholder">
                      {getInitials(trainer.name)}
                    </div>
                  )}

                  <span className="trainer-experience">
                    {getExperience(trainer.experience)}
                  </span>

                  <button
                    className="trainer-view-btn"
                    onClick={() => setSelectedTrainer(trainer)}
                  >
                    VIEW PROFILE
                    <ArrowRight size={17} />
                  </button>
                </div>

                <div className="trainer-card-content">
                  <span className="trainer-role">
                    {trainer.specialization.toUpperCase()}
                  </span>

                  <h3>{trainer.name.toUpperCase()}</h3>

                  <div className="trainer-specialty">
                    <Dumbbell size={16} />
                    {trainer.specialization}
                  </div>

                  <div className="trainer-card-bottom">
                    <span>
                      <Award size={16} />
                      PROFESSIONAL COACH
                    </span>

                    <button
                      className="trainer-arrow"
                      aria-label={`View ${trainer.name} profile`}
                      onClick={() => setSelectedTrainer(trainer)}
                    >
                      <ArrowRight size={19} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* CTA SECTION */}
      <section className="trainers-cta">
        <span className="trainers-eyebrow">
          YOUR GOALS DESERVE GREAT COACHING
        </span>

        <h2>
          READY TO TRAIN
          <br />
          <span>WITH PURPOSE?</span>
        </h2>

        <p>
          Start your fitness journey with the right guidance,
          the right mindset, and a commitment to progress.
        </p>

        <Link to="/programs" className="trainers-primary-btn">
          EXPLORE OUR PROGRAMS
          <ArrowRight size={19} />
        </Link>
      </section>

      {/* TRAINER PROFILE MODAL */}
      {selectedTrainer && (
        <div
          className="trainer-modal-overlay"
          onClick={() => setSelectedTrainer(null)}
        >
          <div
            className="trainer-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="trainer-modal-close"
              onClick={() => setSelectedTrainer(null)}
              aria-label="Close profile"
            >
              <X size={22} />
            </button>

            {selectedTrainer.profileImage ? (
              <img
                src={selectedTrainer.profileImage}
                alt={selectedTrainer.name}
              />
            ) : (
              <div className="trainer-modal-placeholder">
                {getInitials(selectedTrainer.name)}
              </div>
            )}

            <div className="trainer-modal-content">
              <span className="trainer-role">
                {selectedTrainer.specialization.toUpperCase()}
              </span>

              <h2>{selectedTrainer.name}</h2>

              <p>
                {selectedTrainer.bio ||
                  "Our professional trainer is ready to help you achieve your fitness goals."}
              </p>

              <h4>AREA OF EXPERTISE</h4>

              <div className="trainer-certification">
                <CheckCircle2 size={17} />
                {selectedTrainer.specialization}
              </div>

              <p className="trainer-modal-experience">
                Experience: {getExperience(selectedTrainer.experience)}
              </p>

              {selectedTrainer.phone && (
                <p>Contact: {selectedTrainer.phone}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default Trainers;
