import { useEffect, useState } from "react";

const NetworkStatus = () => {
    const [isOnline, setIsOnline] = useState(
        navigator.onLine
    );
    const [showReconnected, setShowReconnected] = useState(false);
    useEffect(() => {
        const handleOffline = () => {
            setIsOnline(false);
            setShowReconnected(false);
        };

        const handleOnline = () => {
            setIsOnline(true);
            setShowReconnected(true);

            const timeout = setTimeout(() => {
                setShowReconnected(false);
            }, 3000);

            return () => clearTimeout(timeout);
        };

        window.addEventListener("offline", handleOffline);
        window.addEventListener("online", handleOnline);

        return () => {
            window.removeEventListener("offline", handleOffline);
            window.removeEventListener("online", handleOnline);
        };
    }, []);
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