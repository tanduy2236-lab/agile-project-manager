import * as projectMemberRepository from "../repositories/projectMember.repository.js";
import * as projectMemberService from "../services/projectMember.service.js";

export const requireProjectRole = (...allowedRoles) => {
    return async (req, res, next) => {
        try {
            const projectId = Number(
                req.params.projectId || req.params.id
            );

            const userId = Number(req.user.userId);

            if (!projectId) {
                return res.status(400).json({
                    error: "Project ID is required.",
                });
            }

            const member =
                await projectMemberRepository.findMember(
                    projectId,
                    userId
                );

            if (!member) {
                return res.status(403).json({
                    error: "You are not a member of this project.",
                });
            }

            if (!allowedRoles.includes(member.role)) {
                return res.status(403).json({
                    error: "You do not have permission to perform this action.",
                });
            }

            req.projectMember = member;
            req.projectRole = member.role;

            next();
        } catch (error) {
            console.error(
                "Project role middleware error:",
                error
            );

            return res.status(500).json({
                error: "Failed to check project permissions.",
            });
        }
    };
};

export const requireTaskProjectRole = (...allowedRoles) => {
    return async (req, res, next) => {
        try {
            await projectMemberService.requireTaskRole(
                req.params.taskId,
                req.user.userId,
                allowedRoles
            );

            next();
        } catch (error) {
            return res.status(error.status || 500).json({
                error: error.message,
            });
        }
    };
};

export const requireProjectEditable = (...allowedRoles) => {
    return async (req, res, next) => {
        try {
            const projectId = Number(
                req.params.projectId || req.params.id
            );
            await projectMemberService.requireProjectEditableRole(
                projectId,
                req.user.userId,
                allowedRoles
            );
            next();
        } catch (error) {
            return res.status(error.status || 500).json({
                error: error.message,
            });
        }
    };
};

export const requireTaskProjectEditable = (...allowedRoles) => {
    return async (req, res, next) => {
        try {
            await projectMemberService.requireTaskEditableRole(
                req.params.taskId,
                req.user.userId,
                allowedRoles
            );
            next();
        } catch (error) {
            return res.status(error.status || 500).json({
                error: error.message,
            });
        }
    };
};

export const requireDocumentProjectEditable = (...allowedRoles) => {
    return async (req, res, next) => {
        try {
            await projectMemberService.requireDocumentEditableRole(
                req.params.documentId,
                req.user.userId,
                allowedRoles
            );
            next();
        } catch (error) {
            return res.status(error.status || 500).json({
                error: error.message,
            });
        }
    };
};