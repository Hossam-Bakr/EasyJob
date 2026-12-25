import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  getStoredLoginState,
  getStoredRole,
  getStoredToken,
} from "../../util/apiConfig";

const ProtectedRoute = ({ allowedRoles, children }) => {
  const location = useLocation();
  const reduxToken = useSelector((state) => state.userInfo.token);
  const reduxRole = useSelector((state) => state.userInfo.role);
  const reduxLogin = useSelector((state) => state.userInfo.isLogin);

  const token = reduxToken || getStoredToken();
  const role = reduxRole || getStoredRole();
  const isLogin = Boolean(reduxLogin || getStoredLoginState() || token);

  if (!isLogin || !token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles?.length && !allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
