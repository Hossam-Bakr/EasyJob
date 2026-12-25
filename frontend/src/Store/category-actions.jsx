import axios from "axios";
import { categoryActions } from "./category-slice";
import { API_BASE_URL } from "../util/apiConfig";

const getAllCategories = () => {
  return async (dispatch) => {
    try {
      const response = await axios(`${API_BASE_URL}categories?limit=1000`);
      const categories = response.data.data;
      dispatch(categoryActions.setCategories(categories));
    } catch (error) {
      console.error(error);
    }
  };
};

export const getAllIndustries = () => {
  return async (dispatch) => {
    try {
      const response = await axios(`${API_BASE_URL}industries`);
      const industries = response.data.data;
      dispatch(categoryActions.setIndustries(industries));
    } catch (error) {
      console.error(error);
    }
  };
};

export const getAllSkills = () => {
  return async (dispatch) => {
    try {
      const response = await axios(`${API_BASE_URL}skills`);
      const skills = response.data.data;
      dispatch(categoryActions.setSkills(skills));
    } catch (error) {
      console.error(error);
    }
  };
};

export default getAllCategories;
