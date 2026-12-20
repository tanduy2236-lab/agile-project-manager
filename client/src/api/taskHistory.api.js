import api from "./axios";

export const getTaskHistory = async (
    taskId,
    page = 1,
    limit = 10
) => {
    const response = await api.get(
        `/tasks/${taskId}/history`,
        {
            params: { page, limit },
        }
    );

    return response.data;
};