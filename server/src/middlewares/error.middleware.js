import { toHttpError } from "../utils/errors.js";

export const apiNotFound = (req, res) => {
    const message = "API không tồn tại.";
    res.status(404).json({ message, error: message });
};

// Express nhận ra error handler nhờ đủ 4 tham số
export const errorHandler = (error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }
    const { status, message } = toHttpError(error);
    if (status >= 500) {
        console.error(error);
    }
    return res.status(status).json({ message, error: message });
};
