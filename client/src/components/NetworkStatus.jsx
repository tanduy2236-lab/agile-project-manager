
import { useEffect, useRef, useState } from "react";

const NetworkStatus = () => {
    const [isOnline, setIsOnline] = useState(
        navigator.onLine
    );

    const [apiError, setApiError] = useState(null);
    const [showReconnected, setShowReconnected] = useState(false);

    const timeoutRef = useRef(null);

    useEffect(() => {
        const clearNotificationTimer = () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
                timeoutRef.current = null;
            }
        };

        const handleOffline = () => {
            clearNotificationTimer();
            setIsOnline(false);
            setApiError(null);
            setShowReconnected(false);
        };

        const handleOnline = () => {
            setIsOnline(true);
            setApiError(null);
            setShowReconnected(true);

            clearNotificationTimer();

            timeoutRef.current = setTimeout(() => {
                setShowReconnected(false);
                timeoutRef.current = null;
            }, 3000);
        };

        // Nhận lỗi kết nối từ Axios
        const handleApiConnectionError = (event) => {
            const { type, message } = event.detail;

            if (type === "NETWORK_OFFLINE") {
                setApiError({
                    type,
                    message
                });
            } else {
                setApiError({
                    type,
                    message
                });
            }

            setShowReconnected(false);
            clearNotificationTimer();
        };

        window.addEventListener("offline", handleOffline);
        window.addEventListener("online", handleOnline);

        window.addEventListener(
            "api-connection-error",
            handleApiConnectionError
        );

        return () => {
            clearNotificationTimer();

            window.removeEventListener("offline", handleOffline);
            window.removeEventListener("online", handleOnline);

            window.removeEventListener(
                "api-connection-error",
                handleApiConnectionError
            );
        };
    }, []);

    // Ưu tiên hiển thị trạng thái mất Internet
    if (!isOnline) {
        return (
            <div className="fixed top-0 left-0 right-0 z-[9999] bg-red-600 text-white px-4 py-3 text-center shadow-md">
                <div className="flex items-center justify-center gap-2">
                    <span>⚠️</span>
                    <span className="font-medium">
                        Không có kết nối Internet. Vui lòng kiểm tra mạng của bạn.
                    </span>
                </div>
            </div>
        );
    }

    // Hiển thị lỗi kết nối API
    if (apiError) {
        return (
            <div className="fixed top-0 left-0 right-0 z-[9999] bg-orange-600 text-white px-4 py-3 text-center shadow-md">
                <div className="flex items-center justify-center gap-2">
                    <span>⚠️</span>
                    <span className="font-medium">
                        {apiError.message}
                    </span>
                </div>
            </div>
        );
    }

    // Hiển thị khi mạng được khôi phục
    if (showReconnected) {
        return (
            <div className="fixed top-0 left-0 right-0 z-[9999] bg-green-600 text-white px-4 py-3 text-center shadow-md">
                <div className="flex items-center justify-center gap-2">
                    <span>✓</span>
                    <span className="font-medium">
                        Kết nối Internet đã được khôi phục.
                    </span>
                </div>
            </div>
        );
    }

    return null;
};

export default NetworkStatus;
