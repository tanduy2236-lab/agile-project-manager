import { errorStatus, publicMessage } from "../utils/errors.js";
import * as projectService from '../services/project.service.js';


export const createProject = async (req, res) => {

    try {

        const result = await projectService.createProject(
            req.body,
            req.user.userId
        );

        return res.status(201).json({
            message: 'Project created successfully',
            project: result
        });

    } catch (error) {

        return res.status(errorStatus(error, 400)).json({
            message: publicMessage(error)
        });

    }

};
export const getProjects = async (req, res) => {
    try{
        const projects = await projectService.getProjects(req.user.userId);

        res.json(projects);
    }catch(error){
        res.status(errorStatus(error, 400)).json({
            error: publicMessage(error),
        });
    }
};
export const updateProject = async (req, res) => {
    try {
        const project = await projectService.updateProject(
            Number(req.params.id),
            req.body,
            req.user.userId
        );

        res.json(project);
    } catch (error) {
        res.status(errorStatus(error, 400)).json({
            error: publicMessage(error),
        });
    }
};
export const deleteProject = async (req, res) => {
    try {
        await projectService.deleteProject(
            Number(req.params.id),
            req.user.userId
        );

        res.json({
            message: "Deleted successfully",
        });
    } catch (error) {
        res.status(errorStatus(error, 400)).json({
            error: publicMessage(error),
        });
    }
};
export const getProjectById = async (req, res) => {
    try {
        const project = await projectService.getProjectById(
            Number(req.params.id),
            req.user.userId
        );

        res.json(project);
    } catch (error) {
        res.status(errorStatus(error, 404)).json({
            error: publicMessage(error),
        });
    }
};
export const completeProject = async (req, res) => {
    try {
        const project = await projectService.completeProject(
            Number(req.params.id),
            req.user.userId
        );
        res.json({
            message: "Project completed successfully",
            project,
        });
    }catch (error) {
        res.status(errorStatus(error, 400)).json({
            error: publicMessage(error),
        });
    }
};
export const reopenProject = async (req, res) => {
    try {
        const project = await projectService.reopenProject(
            Number(req.params.id),
            req.user.userId
        );
        res.json({
            message: "Project reopened successfully",
            project,
        });
    } catch (error) {
        res.status(errorStatus(error, 400)).json({
            error: publicMessage(error),
        });
    }
};