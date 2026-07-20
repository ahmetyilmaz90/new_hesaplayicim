import { Navigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "80px 0" }}>
        <span>Yükleniyor...</span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/giris" replace />;
  }

  return children;
}