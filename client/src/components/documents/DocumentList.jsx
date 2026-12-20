import DocumentItem from "./DocumentItem";
import DocumentFolder from "./DocumentFolder";
import { FileText, Folder } from "lucide-react";
const DocumentList = ({
    t,
    documents,
    folders,
    loading,
    pagination,
    loadingMore,
    onLoadMore,

    canCreateDocument,
    canManageFolder,
    canUploadVersion,
    canEditDocument,
    canDeleteDocument,

    editingDocumentId,
    editingName,
    setEditingName,
    submitting,

    isPreviewable,
    getFileUrl,

    onCreateDocument,

    onEditFolder,
    onDeleteFolder,

    onUpdateDocument,
    onCancelEdit,
    onUploadVersion,
    onViewVersions,
    onEditDocument,
    onMoveDocument,
    onDeleteDocument,
    onDownload,
}) => {
    const docT = t?.documents || {};

    if (loading) {
        return (
            <div
                className="
                    rounded-xl
                    border border-slate-200
                    bg-white
                    p-8
                    text-center
                    text-sm
                    text-slate-500
                    shadow-sm
                    dark:border-slate-700
                    dark:bg-slate-800
                    dark:text-slate-400
                "
            >
                {docT.loading || "Loading documents..."}
            </div>
        );
    }

    const rootDocuments = documents.filter(
        (document) =>
            document.folderId === null ||
            document.folderId === undefined
    );

    return (
        <div className="space-y-4">

            {folders.map((folder) => {
                const folderDocuments = documents.filter(
                    (document) =>
                        Number(document.folderId) === Number(folder.id)
                );

                return (
                    <DocumentFolder
                        key={folder.id}
                        t={t}
                        folder={{
                            ...folder,
                            documents: folderDocuments,
                        }}
                        canManageFolder={canManageFolder}
                        canEditDocument={canEditDocument}
                        canUploadVersion={canUploadVersion}
                        canDeleteDocument={canDeleteDocument}
                        onCreateDocument={
                            canCreateDocument
                                ? onCreateDocument
                                : null
                        }
                        onEditFolder={onEditFolder}
                        onDeleteFolder={onDeleteFolder}
                        onUploadVersion={onUploadVersion}
                        onViewVersions={onViewVersions}
                        onEditDocument={onEditDocument}
                        onMoveDocument={onMoveDocument}
                        onDeleteDocument={onDeleteDocument}
                        onDownload={onDownload}
                        onUpdateDocument={onUpdateDocument}
                        onCancelEdit={onCancelEdit}
                        editingDocumentId={editingDocumentId}
                        editingName={editingName}
                        setEditingName={setEditingName}
                        getFileUrl={getFileUrl}
                        isPreviewable={isPreviewable}
                    />
                );
            })}


            {rootDocuments.length > 0 && (
                <div
                    className="
                        rounded-xl
                        border border-slate-200
                        bg-white
                        shadow-sm
                        dark:border-slate-700
                        dark:bg-slate-800
                    "
                >
                    <div
                        className="
                            border-b border-slate-200
                            px-4 py-3
                            dark:border-slate-700
                        "
                    >
                        <h2 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                            <FileText className="h-5 w-5 shrink-0" />
                            {docT.unfiledDocuments || "Unfiled Documents"}
                        </h2>

                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            {rootDocuments.length}{" "}
                            {rootDocuments.length === 1
                                ? docT.rootDocumentCount || "document"
                                : docT.rootDocumentsCount || "documents"}
                        </p>
                    </div>

                    <div className="divide-y divide-slate-200 dark:divide-slate-700">
                        {rootDocuments.map((document) => (
                            <DocumentItem
                                key={document.id}
                                t={t}
                                document={document}
                                editingDocumentId={editingDocumentId}
                                editingName={editingName}
                                setEditingName={setEditingName}
                                submitting={submitting}
                                canUploadVersion={canUploadVersion}
                                canEditDocument={canEditDocument}
                                canDeleteDocument={canDeleteDocument}
                                isPreviewable={isPreviewable}
                                getFileUrl={getFileUrl}
                                onUpdateDocument={onUpdateDocument}
                                onCancelEdit={onCancelEdit}
                                onUploadVersion={onUploadVersion}
                                onViewVersions={onViewVersions}
                                onEditDocument={onEditDocument}
                                onMoveDocument={onMoveDocument}
                                onDeleteDocument={onDeleteDocument}
                                onDownload={onDownload}
                            />
                        ))}
                    </div>
                </div>
            )}

            {folders.length === 0 &&
                rootDocuments.length === 0 && (
                    <div
                        className="
                            rounded-xl
                            border border-dashed border-slate-300
                            bg-white
                            p-10
                            text-center
                            dark:border-slate-600
                            dark:bg-slate-800
                        "
                    >
                        <div className="mb-2 flex justify-center">
                            <Folder className="h-10 w-10" />
                        </div>

                        <h3 className="font-semibold text-slate-800 dark:text-white">
                            {docT.noDocumentsYet || "No documents yet"}
                        </h3>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            {docT.noDocumentsDescription || "Upload a document or create a folder to get started."}
                        </p>
                    </div>
                )}

            {!loading &&
                pagination &&
                pagination.page < pagination.totalPages && (
                    <div className="flex flex-col items-center gap-2 pt-2">
                        <button
                            type="button"
                            onClick={onLoadMore}
                            disabled={loadingMore}
                            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                        >
                            {loadingMore
                                ? (docT.loadingMore || "Loading...")
                                : (docT.loadMore || "Load more")}
                        </button>
                        <span className="text-xs text-slate-400">
                            {docT.showing || "Showing"} {documents.length} / {pagination.total}
                        </span>
                    </div>
                )}
        </div>
    );
};

export default DocumentList;