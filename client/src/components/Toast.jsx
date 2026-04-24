import { useEffect } from "react";
import "./Toast.css";

export default function Toast({ toasts, removeToast }) {
  return (
    <div className="toast-container" id="toast-container">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onDone={() => removeToast(t.id)} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onDone }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 4000);
    return () => clearTimeout(timer);
  }, [onDone]);

  const iconMap = {
    success: "✅",
    error: "❌",
    info: "ℹ️",
    warning: "⚠️",
  };

  return (
    <div className={`toast toast-${toast.type || "info"}`}>
      <span className="toast-icon">{iconMap[toast.type] || "ℹ️"}</span>
      <span className="toast-message">{toast.message}</span>
      <button className="toast-close" onClick={onDone}>
        ✕
      </button>
    </div>
  );
}
