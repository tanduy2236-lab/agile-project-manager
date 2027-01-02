export class AppError extends Error {
    constructor(status, message) {
        super(message);
        this.name = "AppError";
        this.status = status;
    }
}

const PRISMA_ERRORS = {
    P2002: [409, "Dữ liệu đã tồn tại."],
    P2003: [400, "Dữ liệu liên kết không hợp lệ."],
    P2025: [404, "Không tìm thấy dữ liệu."],
};

// Lỗi từ thư viện hoặc lỗi lập trình: không trả message gốc về client
const isInternal = (error) =>
    String(error?.name).startsWith("Prisma") ||
    [TypeError, ReferenceError, RangeError, SyntaxError].some(
        (type) => error instanceof type
    );

export const toHttpError = (error, defaultStatus = 500) => {
    if (error?.type === "entity.parse.failed") {
        return { status: 400, message: "JSON không hợp lệ." };
    }
    if (PRISMA_ERRORS[error?.code]) {
        const [status, message] = PRISMA_ERRORS[error.code];
        return { status, message };
    }
    if (error?.name === "MulterError") {
        return {
            status: error.code === "LIMIT_FILE_SIZE" ? 413 : 400,
            message: error.message,
        };
    }
    const status = error?.status || (isInternal(error) ? 500 : defaultStatus);
    return {
        status,
        message: status >= 500 || isInternal(error)
            ? "Đã có lỗi xảy ra. Vui lòng thử lại."
            : error.message,
    };
};

export const errorStatus = (error, defaultStatus) =>
    toHttpError(error, defaultStatus).status;

export const publicMessage = (error) => toHttpError(error, 400).message;
