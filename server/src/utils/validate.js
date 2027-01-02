import { AppError } from "./errors.js";

const isEmpty = (value) => value === undefined || value === null || value === "";

// Mỗi rule chỉ kiểm tra, không sửa dữ liệu
const rule = (check, message) => (options = {}) => ({ check, message, ...options });

export const text = (max) =>
    rule(
        (v) => typeof v === "string" && v.trim().length > 0 && v.length <= max,
        `phải là chuỗi không rỗng, tối đa ${max} ký tự`
    );

export const longText = (max) =>
    rule((v) => typeof v === "string" && v.length <= max, `phải là chuỗi, tối đa ${max} ký tự`);

export const password = rule(
    (v) => typeof v === "string" && v.length >= 6 && Buffer.byteLength(v) <= 72,
    "phải dài từ 6 đến 72 ký tự"
);

export const email = rule(
    (v) => typeof v === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
    "không đúng định dạng email"
);

export const integer = (min) =>
    rule(
        (v) => ["number", "string"].includes(typeof v) && Number.isInteger(Number(v)) && Number(v) >= min,
        `phải là số nguyên từ ${min} trở lên`
    );

export const date = rule(
    (v) => typeof v === "string" && !Number.isNaN(Date.parse(v)),
    "không phải ngày hợp lệ"
);

export const oneOf = (values) =>
    rule((v) => values.includes(v), `phải là một trong: ${values.join(", ")}`);

export const findError = (schema, body) => {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return "Dữ liệu gửi lên không hợp lệ.";
    }
    for (const [field, { check, message, required }] of Object.entries(schema)) {
        const value = body[field];
        if (isEmpty(value)) {
            if (required) return `${field} là bắt buộc.`;
            continue;
        }
        if (!check(value)) return `${field} ${message}.`;
    }
    return null;
};

export const validateBody = (schema) => (req, res, next) => {
    const problem = findError(schema, req.body);
    return next(problem ? new AppError(400, problem) : undefined);
};
