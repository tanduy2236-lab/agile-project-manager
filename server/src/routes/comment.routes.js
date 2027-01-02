import { validateBody } from "../utils/validate.js";
import { commentSchema } from "../validators/schemas.js";
import express from "express";

import {
    getTaskComments,
    createTaskComment,
    updateTaskComment,
    deleteTaskComment,
} from "../controllers/comment.controller.js";

import { authenticate } from "../middlewares/auth.middleware.js";
import { requireTaskProjectRole } from "../middlewares/projectRole.middleware.js";

const router = express.Router();

router.get(
    "/tasks/:taskId/comments",
    authenticate,
    requireTaskProjectRole("OWNER", "ADMIN", "MEMBER"),
    getTaskComments
);

router.post(
    "/tasks/:taskId/comments",
    authenticate,
    requireTaskProjectRole("OWNER", "ADMIN", "MEMBER"),
    validateBody(commentSchema),
    createTaskComment
);

router.put(
    "/comments/:id",
    authenticate,
    validateBody(commentSchema),
    updateTaskComment
);

router.delete(
    "/comments/:id",
    authenticate,
    deleteTaskComment
);

export default router;