import api from "./api";

export const registerAPI = async (data) => {
    const response = await api.post("/auth/register", data);
    return response.data;
};

export const loginAPI = async (data) => {
    const response = await api.post("/auth/login", data);
    return response.data;
};

export const logoutAPI = async () => {
    const response = await api.post("/auth/logout");
    return response.data;
};

export const getCurrentUserAPI = async () => {
    const response = await api.get("/auth/me");
    return response.data;
};