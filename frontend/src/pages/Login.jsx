
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../services/authService";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await loginUser(formData);

      if (response.success) {
        const user = response.user;

        if (user.role === "admin") {
          navigate("/admin", { replace: true });
        } else if (user.role === "member") {
          navigate("/dashboard", { replace: true });
        } else if (user.role === "trainer") {
          navigate("/trainer", { replace: true });
        } else {
          setError("Your account has an unrecognized role.");
        }
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <div className="login-container">

        <h1 className="login-logo">
          IRONFORGE<span>.</span>
        </h1>

        <p className="login-subtitle">
          Sign in to your account
        </p>

        {error && (
          <div className="login-error">
            {error}
          </div>
        )}

        <form className="login-form" onSubmit={handleSubmit}>

          <div className="login-field">
            <label htmlFor="email">EMAIL ADDRESS</label>

            <input
              id="email"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <div className="login-field">
            <label htmlFor="password">PASSWORD</label>

            <input
              id="password"
              type="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="current-password"
              required
            />
          </div>

          <button
            type="submit"
            className="login-submit"
            disabled={loading}
          >
            {loading ? "SIGNING IN..." : "LOGIN TO YOUR ACCOUNT"}
          </button>

        </form>

        <p className="login-register">
          Don't have an account?{" "}
          <Link to="/register">Register</Link>
        </p>

        <Link to="/" className="login-home">
          BACK TO HOME
        </Link>

      </div>
    </main>
  );
}

export default Login;
