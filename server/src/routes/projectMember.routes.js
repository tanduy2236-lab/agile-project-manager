import { validateBody } from "../utils/validate.js";
import { addMemberSchema, memberRoleSchema } from "../validators/schemas.js";
import express from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import {
    getMembers,
    addMember,
    updateMemberRole,
    removeMember
} from "../controllers/projectMember.controller.js";
import {
    requireProjectEditable,
    requireProjectRole,
} from "../middlewares/projectRole.middleware.js";
const router = express.Router();

router.get(
    "/projects/:projectId/members",
    authenticate,
    requireProjectRole("OWNER", "ADMIN", "MEMBER"),
    getMembers
);

router.post(
    "/projects/:projectId/members",
    authenticate,
    requireProjectEditable("OWNER", "ADMIN"),
    validateBody(addMemberSchema),
    addMember
);
router.put(
    "/projects/:projectId/members/:userId",
    authenticate,
    requireProjectEditable("OWNER"),
    validateBody(memberRoleSchema),
    updateMemberRole
);
router.delete(
    "/projects/:projectId/members/:userId",
    authenticate,
    requireProjectEditable("OWNER", "ADMIN"),
    removeMember
);
export default router;