import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Gamepad2, LoaderCircle } from "lucide-react";

import { useDispatch } from "react-redux";
import { loginUser, googleAuthUser } from "../../features/auth/authThunks.js";

import "../../styles/login.css";
import StoreFooter from "../store/StoreFooter.jsx";
import StoreNavbar from "../store/StoreNavbar.jsx";

function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const googleButtonRef = useRef(null);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    let attempts = 0;
    const maxAttempts = 50;

    const initializeGoogleSignIn = () => {
      if (!window.google?.accounts?.id || !googleButtonRef.current) {
        return false;
      }

      window.google.accounts.id.initialize({
        client_id:
          "228186806034-umgckj6f3nj7n5qtkd8tb5uu6vfohm5q.apps.googleusercontent.com",

        callback: async (response) => {
          if (!response.credential) {
            setError("Google authentication failed. Please try again.");
            return;
          }

          setError("");
          setGoogleLoading(true);

          try {
            await dispatch(googleAuthUser(response.credential)).unwrap();

            navigate("/", { replace: true });
          } catch (error) {
            setError(
              typeof error === "string"
                ? error
                : "Google authentication failed. Please try again.",
            );
          } finally {
            setGoogleLoading(false);
          }
        },
      });

      window.google.accounts.id.renderButton(googleButtonRef.current, {
        theme: "filled_black",
        size: "large",
        shape: "rectangular",
        text: "signin_with",
        width: 320,
      });

      return true;
    };

    const intervalId = window.setInterval(() => {
      attempts += 1;

      if (initializeGoogleSignIn() || attempts >= maxAttempts) {
        window.clearInterval(intervalId);

        if (attempts >= maxAttempts && !window.google?.accounts?.id) {
          setError("Google Sign-In couldn't load. Please refresh.");
        }
      }
    }, 100);

    return () => window.clearInterval(intervalId);
  }, [dispatch, navigate]);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await dispatch(
        loginUser({
          email: formData.email.trim(),
          password: formData.password,
        }),
      ).unwrap();

      navigate("/", { replace: true });
    } catch (err) {
      setError(
        typeof err === "string"
          ? err
          : "Unable to log in. Please check your credentials.",
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <>
      <StoreNavbar />

      <div className="login-page">
        <div className="login-card">
          <div className="login-header">
            <Gamepad2 size={40} />
            <h1>Welcome Back</h1>
            <p>Sign in to continue your gaming adventure.</p>
          </div>
          <form className="login-form" onSubmit={handleSubmit}>
            <div className="login-input-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="login-input-group">
              <label htmlFor="password">Password</label>

              <div className="login-password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && <p className="login-error">{error}</p>}

            <button
              type="submit"
              className="login-submit-btn"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>

            <p className="login-register-link">
              Don't have an account? <Link to="/register">Create Account</Link>
            </p>
            {/* Google Sign-In */}
            <div className="login-divider">
              <span>OR</span>
            </div>

            <div className="google-login-container">
              <div ref={googleButtonRef}></div>

              {googleLoading && (
                <p className="google-loading-text">
                  <LoaderCircle size={16} className="login-spinner" />
                  Signing in with Google...
                </p>
              )}
            </div>
          </form>
        </div>
      </div>

      <StoreFooter />
    </>
  );
}

export default Login;
