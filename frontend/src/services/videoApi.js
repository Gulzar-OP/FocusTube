import api from "./api";

export const processVideoAPI = async (url) => {

    const response = await api.post(
        "/videos/process",
        { url }
    );

    return response.data;
};