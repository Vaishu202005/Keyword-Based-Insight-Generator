import { Navigate } from "react-router-dom";
import type { JSX } from "react/jsx-runtime";

interface Props {
  children: JSX.Element;
}

function ProtectedRoute({
  children,
}: Props) {
  const token =
    localStorage.getItem(
      "access"
    );

  return token
    ? children
    : <Navigate to="/login" />;
}

export default ProtectedRoute;