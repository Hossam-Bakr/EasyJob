const rawApiUrl =
  process.env.REACT_APP_Base_API_URl || "http://127.0.0.1:3000/api/v1/";

export const API_BASE_URL = rawApiUrl.endsWith("/")
  ? rawApiUrl
  : `${rawApiUrl}/`;

export const MEDIA_BASE_URL = API_BASE_URL.replace(/\/api\/v1\/?$/i, "").replace(
  /\/$/,
  ""
);

export const getStoredToken = () => {
  const rawToken = localStorage.getItem("token");
  if (!rawToken) {
    return null;
  }

  try {
    return JSON.parse(rawToken);
  } catch (error) {
    return rawToken;
  }
};

export const getStoredRole = () => {
  const rawRole = localStorage.getItem("role");
  if (!rawRole) {
    return null;
  }

  try {
    return JSON.parse(rawRole);
  } catch (error) {
    return rawRole;
  }
};

export const getStoredLoginState = () => {
  const rawLogin = localStorage.getItem("isLogin");
  if (!rawLogin) {
    return false;
  }

  try {
    return Boolean(JSON.parse(rawLogin));
  } catch (error) {
    return false;
  }
};

export const getAuthHeaders = (token) => {
  const authToken = token || getStoredToken();
  return authToken ? { Authorization: `Bearer ${authToken}` } : {};
};

export const getUserMediaUrl = (fileName) => {
  if (!fileName) {
    return "";
  }
  return `${MEDIA_BASE_URL}/users/${fileName}`;
};

export const getCompanyMediaUrl = (fileName) => {
  if (!fileName) {
    return "";
  }
  return `${MEDIA_BASE_URL}/companies/${fileName}`;
};

export const getGoogleAuthUrl = () => `${API_BASE_URL}auth/google`;

export const geoJsonToLeafletPosition = (coordinates) => {
  if (!Array.isArray(coordinates) || coordinates.length < 2) {
    return coordinates;
  }

  const [longitude, latitude] = coordinates.map(Number);
  return [latitude, longitude];
};

export const getClientUrl = (path = "") => {
  const origin = window.location.origin;
  if (!path) {
    return origin;
  }
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
};
