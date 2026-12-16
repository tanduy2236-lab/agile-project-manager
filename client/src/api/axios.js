
import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
});

// Tự động đính kèm Access Token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("accessToken");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Xử lý khi Access Token hết hạn
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const errorCode = error.response?.data?.code;

        if (status === 401 && errorCode === "TOKEN_EXPIRED") {
            localStorage.removeItem("accessToken");

            // Xóa thông tin user nếu dự án có lưu
            localStorage.removeItem("user");

            // Chỉ chuyển hướng nếu chưa ở trang Login
            if (window.location.pathname !== "/login") {
                window.location.replace("/login?reason=session-expired");
            }
        }

        return Promise.reject(error);
    }
);

export default api;
