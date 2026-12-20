import { useState } from "react";

import {
    getDocuments,
    createDocument,
    updateDocument,
    deleteDocument,
    getDocumentVersions,
    createDocumentVersion,
} from "../api/document.api";

const useDocuments = (projectId) => {

    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState(null);
    const [loadingMore, setLoadingMore] = useState(false);

    const [versions, setVersions] = useState([]);
    const [loadingVersions, setLoadingVersions] =
        useState(false);

    const [submitting, setSubmitting] =
        useState(false);

    const [selectedDocument, setSelectedDocument] =
        useState(null);

    const [documentName, setDocumentName] =
        useState("");

    const [file, setFile] =
        useState(null);

    const [changeNote, setChangeNote] =
        useState("");

    const [editingDocumentId, setEditingDocumentId] =
        useState(null);

    const [editingName, setEditingName] =
        useState("");


    const loadDocuments = async () => {
        if (!projectId) return;

        try {
            setLoading(true);

            setPagination(null);
            setLoadingMore(false);

            const data = await getDocuments(projectId, 1, 10);

            setDocuments(Array.isArray(data.documents) ? data.documents : []);
            setPagination(data.pagination || null);
        } catch (error) {
            console.error(
                "Error loading documents:",
                error.response?.data || error
            );

            setDocuments([]);
            setPagination(null);
        } finally {
            setLoading(false);
        }
    };

    const loadMoreDocuments = async () => {
        if (
            !projectId ||
            !pagination ||
            loadingMore ||
            pagination.page >= pagination.totalPages
        ) {
            return;
        }

        try {
            setLoadingMore(true);
            const nextPage = pagination.page + 1;
            const data = await getDocuments(projectId, nextPage, 10);

            setDocuments((current) => {
                const existingIds = new Set(current.map((item) => item.id));
                return [
                    ...current,
                    ...(Array.isArray(data.documents) ? data.documents : []).filter(
                        (item) => !existingIds.has(item.id)
                    ),
                ];
            });
            setPagination(data.pagination || null);
        } catch (error) {
            console.error(
                "Error loading more documents:",
                error.response?.data || error
            );
        } finally {
            setLoadingMore(false);
        }
    };


    const createDocumentHandler = async (folderId = null) => {
    if (!documentName.trim()) {
        alert("Document name is required.");
        return false;
    }

    if (!file) {
        alert("Please select a file.");
        return false;
    }

    try {
        setSubmitting(true);

        await createDocument(
            projectId,
            documentName.trim(),
            file,
            changeNote.trim(),
            folderId
        );

        setDocumentName("");
        setFile(null);
        setChangeNote("");

        await loadDocuments();

        return true;

    } catch (error) {
        console.error(
            "Error creating document:",
            error.response?.data || error
        );

        alert(
            error.response?.data?.message ||
            "Failed to create document."
        );

        return false;

    } finally {
        setSubmitting(false);
    }
};


    const openVersionModal = (document) => {
        setSelectedDocument(document);
    };

    const createVersion = async ({
        file,
        changeNote,
    }) => {
        if (!selectedDocument) {
            return false;
        }

        if (!file) {
            alert("Please select a file.");
            return false;
        }

        try {
            setSubmitting(true);

            await createDocumentVersion(
                selectedDocument.id,
                file,
                changeNote.trim()
            );

            await loadDocuments();

            return true;
        } catch (error) {
            console.error(
                "Error uploading version:",
                error.response?.data || error
            );

            alert(
                error.response?.data?.message ||
                    "Failed to upload new version."
            );

            return false;
        } finally {
            setSubmitting(false);
        }
    };

    const openVersions = async (document) => {
        try {
            setSelectedDocument(document);
            setLoadingVersions(true);

            const data =
                await getDocumentVersions(
                    document.id
                );

            setVersions(
                Array.isArray(data)
                    ? data
                    : []
            );

            return true;
        } catch (error) {
            console.error(
                "Error loading versions:",
                error.response?.data || error
            );

            setVersions([]);

            return false;
        } finally {
            setLoadingVersions(false);
        }
    };

    const startEditing = (document) => {
        setEditingDocumentId(document.id);
        setEditingName(document.name);
    };

    const cancelEditing = () => {
        setEditingDocumentId(null);
        setEditingName("");
    };

    const updateDocumentHandler = async (documentId) => {
        if (!editingName.trim()) {
            alert("Document name is required.");
            return false;
        }

        try {
            setSubmitting(true);

            await updateDocument(
                documentId,
                {
                    name: editingName.trim(),
                }
            );

            cancelEditing();

            await loadDocuments();

            return true;
        } catch (error) {
            console.error(
                "Error updating document:",
                error.response?.data || error
            );

            alert(
                error.response?.data?.message ||
                    "Failed to update document."
            );

            return false;
        } finally {
            setSubmitting(false);
        }
    };

    const deleteDocumentHandler = async (document) => {
        if (!document) return false;

        try {
            setSubmitting(true);

            await deleteDocument(
                document.id
            );

            await loadDocuments();

            return true;
        } catch (error) {
            console.error(
                "Error deleting document:",
                error.response?.data || error
            );

            alert(
                error.response?.data?.message ||
                    "Failed to delete document."
            );

            return false;
        } finally {
            setSubmitting(false);
        }
    };

    return {
        documents,
        setDocuments,
        loading,
        loadDocuments,
        pagination,
        loadingMore,
        loadMoreDocuments,

        documentName,
        setDocumentName,
        file,
        setFile,
        changeNote,
        setChangeNote,

        versions,
        loadingVersions,
        selectedDocument,
        setSelectedDocument,

        submitting,
        setSubmitting,

        createDocumentHandler,

        openVersionModal,
        createVersion,
        openVersions,

        editingDocumentId,
        editingName,
        setEditingName,
        startEditing,
        cancelEditing,
        updateDocumentHandler,

        deleteDocumentHandler,
    };
};

export default useDocuments;

