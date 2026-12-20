import api from "./api";

export const addHistoryAPI = async (data) => {

    const response = await api.post(
        "/history",
        data
    );

    return response.data;
};

export const getHistoryAPI = async (params = {}) => {

    const response = await api.get(
        "/history",
        { params }
    );

    return response.data;
};

export const deleteHistoryAPI = async (id) => {

    const response = await api.delete(
        `/history/${id}`
    );

    return response.data;
};

export const clearHistoryAPI = async () => {

    const response = await api.delete(
        "/history/clear"
    );

    return response.data;
};
export const updateProgressAPI = async (
    videoId,
    data
) => {

    const response = await api.patch(
        `/history/${videoId}/progress`,
        data
    );

    return response.data;
};


export const getVideoProgressAPI = async (videoId) => {

    const response = await api.get(
        `/history/${videoId}/progress`
    );

    return response.data;
};


export const getContinueWatchingAPI = async () => {

    const response = await api.get(
        "/history/continue-watching"
    );

    return response.data;
};