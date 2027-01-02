
import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api",
    withCredentials: true,
});

// Tự động gửi Access Token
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

// Phát thông báo lỗi kết nối cho toàn ứng dụng
const notifyConnectionError = (type, message) => {
    window.dispatchEvent(
        new CustomEvent("api-connection-error", {
            detail: { type, message }
        })
    );
};

// Xử lý phản hồi từ Backend
api.interceptors.response.use(
    (response) => response,

    (error) => {
        // 1. Xử lý lỗi không nhận được phản hồi HTTP
        if (!error.response) {
            // Bỏ qua request bị hủy
            if (error.code === "ERR_CANCELED") {
                return Promise.reject(error);
            }

            // Phân biệt mất Internet và Backend không truy cập được
            if (!navigator.onLine) {
                error.apiErrorType = "NETWORK_OFFLINE";

                notifyConnectionError(
                    "NETWORK_OFFLINE",
                    "Không có kết nối Internet. Vui lòng kiểm tra mạng của bạn."
                );
            } else {
                error.apiErrorType = "BACKEND_UNAVAILABLE";

                notifyConnectionError(
                    "BACKEND_UNAVAILABLE",
                    "Không thể kết nối đến máy chủ. Vui lòng thử lại sau."
                );
            }

            return Promise.reject(error);
        }

        // 2. Xử lý khi Access Token hết hạn
        const status = error.response.status;
        const errorCode = error.response.data?.code;

        if (
            status === 401 &&
            errorCode === "TOKEN_EXPIRED"
        ) {
            localStorage.removeItem("accessToken");
            localStorage.removeItem("user");

            if (window.location.pathname !== "/login") {
                window.location.replace(
                    "/login?reason=session-expired"
                );
            }
        }

        if (
            status === 403 &&
            window.location.pathname !== "/403"
        ) {
            window.location.replace("/403");
        }

        // 3. Backend vẫn phản hồi nhưng xảy ra lỗi Server
        if (status >= 500) {
            error.apiErrorType = "SERVER_ERROR";

            notifyConnectionError(
                "SERVER_ERROR",
                "Máy chủ đang gặp sự cố. Vui lòng thử lại sau."
            );
        }

        return Promise.reject(error);
    }
);

export default api;
