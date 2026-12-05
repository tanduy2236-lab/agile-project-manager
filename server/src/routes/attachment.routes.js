import express from "express";

import {
    getAttachments,
    uploadAttachment,
    deleteAttachment,
    downloadAttachment,
} from "../controllers/attachment.controller.js";

import upload, { handleUploadError } from "../middlewares/upload.middleware.js";
import {authenticate} from "../middlewares/auth.middleware.js";
import {
    requireTaskProjectRole,
    requireTaskProjectEditable,
} from "../middlewares/projectRole.middleware.js";

const router = express.Router();

router.get(
    "/tasks/:taskId/attachments",
    authenticate,
    requireTaskProjectRole("OWNER", "ADMIN", "MEMBER"),
    getAttachments
);

router.post(
    "/tasks/:taskId/attachments",
    authenticate,
    requireTaskProjectEditable("OWNER", "ADMIN", "MEMBER"),
    upload.single("file"),
    handleUploadError,
    uploadAttachment
);

router.delete(
    "/attachments/:id",
    authenticate,
    deleteAttachment
);
router.get(
    "/attachments/:id/download",
    authenticate,
    downloadAttachment
);
export default router;