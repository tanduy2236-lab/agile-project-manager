import express from "express";

import {
    getDocumentsController,
    getDocumentController,
    createDocumentController,
    updateDocumentController,
    createDocumentVersionController,
    getDocumentVersionsController,
    deleteDocumentController,
    moveDocumentController,
} from "../controllers/document.controller.js";

import documentUpload, {
    handleDocumentUploadError,
} from "../middlewares/documentUpload.middleware.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import {
    requireDocumentProjectEditable,
    requireProjectEditable,
    requireProjectRole,
} from "../middlewares/projectRole.middleware.js";

const router = express.Router();

router.get(
    "/projects/:projectId/documents",
    authenticate,
    requireProjectRole("OWNER", "ADMIN", "MEMBER"),
    getDocumentsController
);
router.post(
    "/projects/:projectId/documents",
    authenticate,
    requireProjectEditable("OWNER", "ADMIN", "MEMBER"),
    documentUpload.single("file"),
    handleDocumentUploadError,
    createDocumentController
);
router.get(
    "/documents/:documentId",
    authenticate,
    getDocumentController
);
router.put(
    "/documents/:documentId",
    authenticate,
    updateDocumentController
);
router.get(
    "/documents/:documentId/versions",
    authenticate,
    getDocumentVersionsController
);
router.post(
    "/documents/:documentId/versions",
    authenticate,
    requireDocumentProjectEditable("OWNER", "ADMIN", "MEMBER"),
    documentUpload.single("file"),
    handleDocumentUploadError,
    createDocumentVersionController
);
router.delete(
    "/documents/:documentId",
    authenticate,
    deleteDocumentController
);
router.patch(
    "/documents/:documentId/move",
    authenticate,
    moveDocumentController
);
export default router;