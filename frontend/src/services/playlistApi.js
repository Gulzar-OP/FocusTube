import api from "./api";

export const createPlaylistAPI = async (data) => {
    const response = await api.post("/playlists", data);
    return response.data;
};

export const getPlaylistsAPI = async () => {
    const response = await api.get("/playlists");
    return response.data;
};

export const getPlaylistAPI = async (id) => {
    const response = await api.get(`/playlists/${id}`);
    return response.data;
};

export const updatePlaylistAPI = async (id, data) => {
    const response = await api.patch(
        `/playlists/${id}`,
        data
    );
    return response.data;
};

export const deletePlaylistAPI = async (id) => {
    const response = await api.delete(`/playlists/${id}`);
    return response.data;
};

export const addVideoToPlaylistAPI = async (id, data) => {
    const response = await api.post(
        `/playlists/${id}/videos`,
        data
    );
    return response.data;
};

export const removeVideoFromPlaylistAPI = async (
    id,
    videoId
) => {
    const response = await api.delete(
        `/playlists/${id}/videos/${videoId}`
    );
    return response.data;
};
export const importYouTubePlaylistAPI = async (data) => {

    const response = await api.post(
        "/playlists/import",
        data
    );

    return response.data;
};

export const getPlaylistProgressAPI = async (id) => {

    const response = await api.get(
        `/playlists/${id}/progress`
    );

    return response.data;
};


export const markVideoCompletionAPI = async (
    playlistId,
    videoId,
    isCompleted
) => {

    const response = await api.patch(
        `/playlists/${playlistId}/videos/${videoId}/completion`,
        {
            isCompleted
        }
    );

    return response.data;
};