import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Gamepad2, LoaderCircle, ShieldCheck } from "lucide-react";

import { restoreSession } from "../../features/auth/authThunks.js";

function AuthInitializer({ children }) {
  const dispatch = useDispatch();

  const isInitializing = useSelector((state) => state.auth.isInitializing);

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  if (isInitializing) {
    return (
      <div className="auth-initializing" role="status" aria-live="polite">
        <div className="auth-loader-content">
          <div className="auth-loader-icon">
            <Gamepad2 size={38} />
            <span className="auth-loader-ring"></span>
          </div>

          <h2>Restoring Your Session</h2>

          <p className="auth-loader-description">
            We're securely reconnecting you to GamersHub. Just a moment while we
            get everything ready.
          </p>

          <div className="auth-skeleton">
            <div className="auth-skeleton-line auth-skeleton-title"></div>
            <div className="auth-skeleton-line"></div>
            <div className="auth-skeleton-line auth-skeleton-short"></div>
          </div>

          <div className="auth-progress-track">
            <div className="auth-progress-bar"></div>
          </div>

          <div className="auth-loader-status">
            <LoaderCircle size={16} className="auth-loader-spinner" />
            <span>Checking your authentication...</span>
          </div>

          <div className="auth-loader-notice">
            <ShieldCheck size={18} />
            <span>
              Session restoration may take up to 30 seconds due to free backend service. Please don't
              refresh or close this page.
            </span>
          </div>
        </div>
      </div>
    );
  }

  return children;
}

export default AuthInitializer;
