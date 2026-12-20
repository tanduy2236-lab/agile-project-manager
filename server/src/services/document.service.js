import * as documentRepository from "../repositories/document.repository.js";
import * as projectMemberService from "./projectMember.service.js";
import { createUserNotification } from "./notification.service.js";
import path from "path";
import prisma from "../config/prisma.js";
import { normalizeUtf8Text } from "../utils/fileName.js";

const normalizeDocumentName = (document) => {
    if (!document) return document;

    return {
        ...document,
        name: normalizeUtf8Text(document.name),
        versions: Array.isArray(document.versions)
            ? document.versions.map((version) => ({
                ...version,
                fileName: normalizeUtf8Text(version.fileName),
                changeNote: normalizeUtf8Text(version.changeNote),
            }))
            : document.versions,
    };
};

const normalizeVersion = (version) => {
    if (!version) return version;

    return {
        ...version,
        fileName: normalizeUtf8Text(version.fileName),
        changeNote: normalizeUtf8Text(version.changeNote),
        document: version.document
            ? {
                ...version.document,
                name: normalizeUtf8Text(version.document.name),
            }
            : version.document,
    };
};

export const getDocuments = async (projectId, userId, options = {}) => {
    await projectMemberService.requireRole(
        Number(projectId),
        Number(userId),
        ["OWNER", "ADMIN", "MEMBER"]
    );

    const page = Math.max(1, Number.parseInt(options.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(options.limit, 10) || 10));

    const result =
        await documentRepository.getDocumentsByProjectId(
            Number(projectId),
            page,
            limit
        );

    const normalizedDocuments =
        result.documents.map(normalizeDocumentName);

    await Promise.all(
        result.documents
            .filter((document, index) =>
                document.name !== normalizedDocuments[index].name
            )
            .map((document) =>
                documentRepository.updateDocument(
                    document.id,
                    { name: normalizeUtf8Text(document.name) }
                )
            )
    );

    return {
        documents: normalizedDocuments,
        pagination: result.pagination,
    };
};
export const getDocumentById = async (documentId, userId) => {
    const document =
        await documentRepository.getDocumentById(
            Number(documentId)
        );

    if (!document) {
        throw new Error("Document not found.");
    }

    await projectMemberService.requireRole(
        document.projectId,
        Number(userId),
        ["OWNER", "ADMIN", "MEMBER"]
    );

    const normalizedDocument =
        normalizeDocumentName(document);

    if (document.name !== normalizedDocument.name) {
        await documentRepository.updateDocument(
            document.id,
            { name: normalizedDocument.name }
        );
    }

    return normalizedDocument;
};
export const createDocument = async ({
    projectId,
    userId,
    name,
    file,
    changeNote,
    folderId,
}) => {
    await projectMemberService.requireProjectEditableRole(
        Number(projectId),
        Number(userId),
        ["OWNER", "ADMIN", "MEMBER"]
    );

    if (!name?.trim()) {
        throw new Error("Document name is required.");
    }

    if (!file) {
        throw new Error("File is required.");
    }

    
    const document =
    await documentRepository.createDocument({
        projectId: Number(projectId),
        createdBy: Number(userId),
        folderId:
            folderId === null ||
            folderId === "" ||
            folderId === undefined
                ? null
                : Number(folderId),
        name: normalizeUtf8Text(name),
    });

    const normalizedDocumentName =
        normalizeUtf8Text(document.name);
    document.name = normalizedDocumentName;

    const version =
        await documentRepository.createDocumentVersion({
            documentId: document.id,
            uploadedBy: Number(userId),
            version: 1,
            fileName: normalizeUtf8Text(file.originalname),
            fileUrl: `/uploads/documents/${file.filename}`,
            fileType: file.mimetype,
            fileSize: file.size,
            changeNote: normalizeUtf8Text(changeNote?.trim()) || null,
        });


    const members =
        await projectMemberService.getMembers(
            Number(projectId)
        );

    for (const member of members) {
        if (Number(member.userId) === Number(userId)) {
            continue;
        }

        await createUserNotification(
            member.userId,
            {
                vi: `Tài liệu "${document.name}" đã được tạo`,
                en: `The document "${document.name}" was created`,
            },
            "DOCUMENT_CREATED",
            null,
            document.id,
            version.id
        );
    }

    return normalizeDocumentName({
        ...document,
        versions: [version],
    });
};
export const updateDocument = async (documentId,userId,data) => {
    const document =
        await documentRepository.getDocumentById(
            Number(documentId)
        );

    if (!document) {
        throw new Error("Document not found.");
    }

    await projectMemberService.requireProjectEditableRole(
        document.projectId,
        Number(userId),
        ["OWNER", "ADMIN", "MEMBER"]
    );

    const updateData = {};

    if (data.name !== undefined) {
        if (!data.name.trim()) {
            throw new Error("Document name is required.");
        }

        updateData.name = normalizeUtf8Text(data.name);
    }

    const updatedDocument =
        await documentRepository.updateDocument(
        Number(documentId),
        updateData
        );

    return normalizeDocumentName(updatedDocument);
};
export const createDocumentVersion = async ({
    documentId,
    userId,
    file,
    changeNote,
}) => {
    const document =
        await documentRepository.getDocumentById(
            Number(documentId)
        );

    if (!document) {
        throw new Error("Document not found.");
    }

    await projectMemberService.requireProjectEditableRole(
        document.projectId,
        Number(userId),
        ["OWNER", "ADMIN", "MEMBER"]
    );

    if (!file) {
        throw new Error("File is required.");
    }

    const latestVersion =
        await documentRepository.getLatestDocumentVersion(
            Number(documentId)
        );

    const nextVersion =
        latestVersion
            ? latestVersion.version + 1
            : 1;

    const version =
        await documentRepository.createDocumentVersion({
            documentId: Number(documentId),
            uploadedBy: Number(userId),
            version: nextVersion,
            fileName: normalizeUtf8Text(file.originalname),
            fileUrl: `/uploads/documents/${file.filename}`,
            fileType: file.mimetype,
            fileSize: file.size,
            changeNote: normalizeUtf8Text(changeNote?.trim()) || null,
        });


    const members =
        await projectMemberService.getMembers(
            Number(document.projectId)
        );

    for (const member of members) {
        if (Number(member.userId) === Number(userId)) {
            continue;
        }

        await createUserNotification(
            member.userId,
            {
                vi: `Tài liệu "${document.name}" đã được cập nhật lên version ${nextVersion}`,
                en: `The document "${document.name}" was updated to version ${nextVersion}`,
            },
            "DOCUMENT_VERSION",
            null,
            document.id,
            version.id
        );
    }

    return normalizeVersion(version);
};
export const getDocumentVersions = async (documentId,userId) => {
    const document =
        await documentRepository.getDocumentById(
            Number(documentId)
        );

    if (!document) {
        throw new Error("Document not found.");
    }

    await projectMemberService.requireRole(
        document.projectId,
        Number(userId),
        ["OWNER", "ADMIN", "MEMBER"]
    );

    const versions =
        await documentRepository.getDocumentVersions(
            Number(documentId)
        );

    return versions.map(normalizeVersion);
};
export const deleteDocument = async (documentId,userId) => {
    const document =
        await documentRepository.getDocumentById(
            Number(documentId)
        );

    if (!document) {
        throw new Error("Document not found.");
    }

    await projectMemberService.requireProjectEditableRole(
        document.projectId,
        Number(userId),
        ["OWNER", "ADMIN"]
    );

    return documentRepository.deleteDocument(
        Number(documentId)
    );
};
export const getDocumentVersionById = async (
    versionId,
    userId
) => {
    const version =
        await documentRepository.getDocumentVersionById(
            Number(versionId)
        );

    if (!version) {
        throw new Error("Document version not found.");
    }

    await projectMemberService.requireRole(
        version.document.projectId,
        Number(userId),
        ["OWNER", "ADMIN", "MEMBER"]
    );

    const absolutePath = path.join(
        process.cwd(),
        "uploads",
        "documents",
        path.basename(version.fileUrl)
    );

    return normalizeVersion({
        ...version,
        absolutePath,
    });
};
export const moveDocument = async ({
    documentId,
    userId,
    folderId,
}) => {
    const document = await prisma.document.findUnique({
        where: {
            id: documentId,
        },
    });

    if (!document) {
        throw new Error("Document not found.");
    }
    const member = await prisma.projectMember.findUnique({
        where: {
            projectId_userId: {
                projectId: document.projectId,
                userId,
            },
        },
    });

    if (!member) {
        throw new Error(
            "You do not have permission to perform this action."
        );
    }
    await projectMemberService.requireProjectActive(
        document.projectId
    );
    if (folderId !== null) {
        const folder = await prisma.documentFolder.findUnique({
            where: {
                id: Number(folderId),
            },
        });

        if (!folder) {
            throw new Error("Folder not found.");
        }

        if (folder.projectId !== document.projectId) {
            throw new Error(
                "Folder does not belong to this project."
            );
        }
    }

    return await prisma.document.update({
        where: {
            id: documentId,
        },
        data: {
            folderId:
                folderId === null
                    ? null
                    : Number(folderId),
        },
        include: {
            creator: true,
            versions: {
                orderBy: {
                    version: "desc",
                },
            },
        },
    });
};