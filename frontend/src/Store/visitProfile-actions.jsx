import axios from "axios";
import { showProfileActions } from "./showprofile-slice";
import { visitProfileActions } from "./visitProfile-slice";
import { API_BASE_URL } from "../util/apiConfig";

const fetchVisitProfileData = (token, role, id) => {
  return async (dispatch) => {
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      if (role === "company") {
        const res = await axios.get(`${API_BASE_URL}companies/profile/${id}`, {
          headers,
        });

        dispatch(showProfileActions.setIsMyProfile(false));
        const companyData = res.data.data.companyProfile;
        dispatch(visitProfileActions.setProfileInfo(companyData));
        return res.data;
      }

      const res = await axios.get(`${API_BASE_URL}users/profile/${id}`, {
        headers,
      });
      const userData = res.data.data;
      dispatch(showProfileActions.setIsMyProfile(false));
      dispatch(visitProfileActions.setProfileInfo(userData));
      return res.data;
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };
};

export default fetchVisitProfileData;
