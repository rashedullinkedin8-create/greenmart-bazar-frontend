import { Navigate } from "react-router-dom"

export default function PrivateRoute({ children }) {
  const loggedIn = localStorage.getItem("user")

  if (!loggedIn) {
    return <Navigate to="/login" />
  }

  return children
}
