import multer from "multer";
import path from "path";
import fs from "fs";
import { normalizeUploadedFileName } from "../utils/fileName.js";

const uploadDir = path.resolve("uploads/documents");

if(!fs.existsSync(uploadDir)){
    fs.mkdirSync(uploadDir, {
        recursive: true,
    });
}
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },

    filename: (req, file, cb) => {
        file.originalname = normalizeUploadedFileName(file.originalname);
        const uniqueName =
            `${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;

        cb(null, uniqueName);
    },
});

const documentUpload = multer({
    storage,

    limits: {fileSize: 20 * 1024 * 1024,},

    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            "application/pdf",

            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",

            "application/vnd.ms-excel",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",

            "application/vnd.ms-powerpoint",
            "application/vnd.openxmlformats-officedocument.presentationml.presentation",

            "text/plain",
            "text/csv",

            "image/jpeg",
            "image/png",
            "image/gif",
            "image/webp",

            "application/zip",
            "application/x-rar-compressed",
            "application/x-7z-compressed",
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(
                new Error(
                    "File type is not supported."
                ),
                false
            );
        }
    },
});
export default documentUpload;

export const handleDocumentUploadError = (
    error,
    req,
    res,
    next,
) => {
    if (error instanceof multer.MulterError) {
        if (error.code === "LIMIT_FILE_SIZE") {
            return res.status(413).json({
                message: "File size must be 20 MB or smaller",
            });
        }

        return res.status(400).json({
            message: "Invalid file upload",
        });
    }

    if (error?.message === "File type is not supported.") {
        return res.status(400).json({
            message: error.message,
        });
    }

    return next(error);
};