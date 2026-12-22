import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Eye, EyeOff, Gamepad2, ShieldCheck, LoaderCircle } from "lucide-react";

import authService from "../../services/authService.js";
import { googleAuthUser } from "../../features/auth/authThunks.js";

import "../../styles/register.css";
import StoreNavbar from "../store/StoreNavbar.jsx";
import StoreFooter from "../store/StoreFooter.jsx";

function Register() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const googleButtonRef = useRef(null);
  const [googleLoading, setGoogleLoading] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const initializeGoogleSignIn = () => {
      if (!window.google || !googleButtonRef.current) {
        return;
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
          setSuccess("");
          setGoogleLoading(true);

          try {
            await dispatch(googleAuthUser(response.credential)).unwrap();

            setSuccess("Google sign-up successful!");

            navigate("/");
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
        text: "signup_with",
        width: 320,
      });
    };

    const checkGoogleLibrary = setInterval(() => {
      if (window.google) {
        clearInterval(checkGoogleLibrary);
        initializeGoogleSignIn();
      }
    }, 100);

    return () => clearInterval(checkGoogleLibrary);
  }, [dispatch, navigate]);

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
    setSuccess("");
    setLoading(true);

    try {
      const response = await authService.register(formData);

      setSuccess(response.message || "Registration successful!");

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Registration failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <StoreNavbar />

      <div className="register-page">
        <div className="register-card">
          {loading ? (
            <div className="register-loading-screen" aria-live="polite">
              <div className="register-loader-icon">
                <Gamepad2 size={38} />
                <span className="register-loader-ring"></span>
              </div>

              <h1>Creating Your Account</h1>

              <p className="register-loader-description">
                We're setting up your GamersHub account. Please stay with us
                while we complete the process.
              </p>

              <div className="register-skeleton">
                <div className="skeleton-line skeleton-title"></div>
                <div className="skeleton-line skeleton-text"></div>
                <div className="skeleton-line skeleton-text short"></div>
              </div>

              <div className="register-progress-track">
                <div className="register-progress-bar"></div>
              </div>

              <div className="register-loader-status">
                <LoaderCircle size={16} className="register-spinner" />
                <span>Creating your account...</span>
              </div>

              <div className="register-loader-notice">
                <ShieldCheck size={17} />
                <span>
                  Account creation may take up to 2 minutes and 10 seconds due
                  to free backend service. Please don't refresh or close this
                  page.
                </span>
              </div>
            </div>
          ) : (
            <>
              <div className="register-header">
                <Gamepad2 size={40} />
                <h1>Create Account</h1>
                <p>Join GamersHub and explore your next adventure.</p>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="fullName">Full Name</label>
                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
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

                <div className="form-group">
                  <label htmlFor="password">Password</label>

                  <div className="password-input-wrapper">
                    <input
                      type={showPassword ? "text" : "password"}
                      id="password"
                      name="password"
                      placeholder="Create a password"
                      value={formData.password}
                      onChange={handleChange}
                      minLength={6}
                      required
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="password-toggle"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {error && <p className="form-error">{error}</p>}
                {success && <p className="form-success">{success}</p>}

                <button type="submit" disabled={loading}>
                  {loading ? "Creating Account..." : "Create Account"}
                </button>
              </form>
              {/* Google Sign-Up */}
              <div className="register-divider">
                <span>OR</span>
              </div>

              <div className="google-signup-container">
                <div ref={googleButtonRef}></div>

                {googleLoading && (
                  <p className="google-loading-text">
                    <LoaderCircle size={16} className="register-spinner" />
                    Signing up with Google...
                  </p>
                )}
              </div>
              <p className="register-footer">
                Already have an account? <Link to="/login">Sign In</Link>
              </p>
            </>
          )}
        </div>
      </div>

      <StoreFooter />
    </>
  );
}

export default Register;
