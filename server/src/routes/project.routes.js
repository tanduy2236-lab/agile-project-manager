import express from 'express';
import { createProject,getProjects,getProjectById,updateProject,deleteProject,completeProject,reopenProject } from '../controllers/project.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireProjectRole } from '../middlewares/projectRole.middleware.js';
const router = express.Router();

router.post('/', authenticate, createProject);
router.get("/", authenticate, getProjects);
router.put(
    "/:id",
    authenticate,
    requireProjectRole("OWNER"),
    updateProject
);
router.delete(
    "/:id",
    authenticate,
    requireProjectRole("OWNER"),
    deleteProject
);
router.get(
    "/:id",
    authenticate,
    requireProjectRole("OWNER", "ADMIN", "MEMBER"),
    getProjectById
);
router.patch(
    "/:id/complete",
    authenticate,
    requireProjectRole("OWNER"),
    completeProject
);
router.patch(
    "/:id/reopen",
    authenticate,
    requireProjectRole("OWNER"),
    reopenProject
);


export default router;