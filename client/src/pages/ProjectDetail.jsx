import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { getProjectById, reopenProject } from "../api/project.api";
import {getTranslations,getSavedLanguage} from "../utils/language";
import ActivityTimeline from "../components/project/ActivityTimeline";
import ReopenProjectModal from "../components/project/ReopenProjectModal";

const ProjectDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const language = getSavedLanguage();
    const t = getTranslations(language);

    const [project, setProject] = useState(null);
    const [showReopenModal, setShowReopenModal] = useState(false);
    const [isReopening, setIsReopening] = useState(false);

    useEffect(() => {
        const loadProject = async () => {
            try {
                const data = await getProjectById(id);
                setProject(data);
            } catch (error) {
                console.log(error);
            }
        };

        loadProject();
    }, [id]);

    if (!project) {
        return (
            <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#f8fafc,_#f1f5f9_55%,_#e2e8f0)] dark:bg-slate-950">
                <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
                    <div className="animate-pulse overflow-hidden rounded-3xl bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 shadow-2xl dark:from-slate-800 dark:via-slate-700 dark:to-slate-800">
                        <div className="flex flex-col gap-6 p-8 lg:flex-row lg:items-end lg:justify-between lg:p-10">
                            <div className="w-full max-w-2xl space-y-4">
                                <div className="h-3 w-28 rounded-full bg-slate-300 dark:bg-slate-600" />
                                <div className="h-10 w-3/4 rounded-xl bg-slate-300 dark:bg-slate-600" />
                                <div className="h-4 w-full rounded-lg bg-slate-300 dark:bg-slate-600" />
                                <div className="h-4 w-5/6 rounded-lg bg-slate-300 dark:bg-slate-600" />
                            </div>

                            <div className="flex w-full max-w-xl flex-col items-end gap-4">
                                <div className="flex flex-wrap justify-end gap-3">
                                    <div className="h-12 w-36 rounded-xl bg-slate-300 dark:bg-slate-600" />
                                    <div className="h-12 w-36 rounded-xl bg-slate-300 dark:bg-slate-600" />
                                    <div className="h-12 w-36 rounded-xl bg-slate-300 dark:bg-slate-600" />
                                    <div className="h-12 w-36 rounded-xl bg-slate-300 dark:bg-slate-600" />
                                </div>
                                <div className="grid w-full gap-3 sm:grid-cols-3">
                                    <div className="h-24 rounded-2xl bg-slate-300/90 dark:bg-slate-600/80" />
                                    <div className="h-24 rounded-2xl bg-slate-300/90 dark:bg-slate-600/80" />
                                    <div className="h-24 rounded-2xl bg-slate-300/90 dark:bg-slate-600/80" />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
                        <div className="animate-pulse rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            <div className="h-4 w-28 rounded-full bg-slate-200 dark:bg-slate-700" />
                            <div className="mt-4 h-7 w-52 rounded-xl bg-slate-200 dark:bg-slate-700" />
                            <div className="mt-6 space-y-4">
                                <div className="h-4 w-full rounded-lg bg-slate-200 dark:bg-slate-700" />
                                <div className="h-4 w-5/6 rounded-lg bg-slate-200 dark:bg-slate-700" />
                                <div className="h-4 w-full rounded-lg bg-slate-200 dark:bg-slate-700" />
                            </div>
                        </div>

                        <div className="animate-pulse rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            <div className="h-4 w-28 rounded-full bg-slate-200 dark:bg-slate-700" />
                            <div className="mt-6 space-y-4">
                                <div className="h-20 rounded-2xl bg-slate-200 dark:bg-slate-700" />
                                <div className="h-20 rounded-2xl bg-slate-200 dark:bg-slate-700" />
                                <div className="h-20 rounded-2xl bg-slate-200 dark:bg-slate-700" />
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        );
    }

    const statusLabel = project.status === "COMPLETED" ? t.projects.completed : t.projects.active;
    const statusTone = project.status === "COMPLETED"
        ? "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200"
        : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300";
    const {
        totalTasks,
        completedTasks,
        memberCount,
        totalSprints,
        activeSprints,
        completedSprints,
    } = project.metrics;
    const deliveryProgress = totalTasks
        ? Math.round((completedTasks / totalTasks) * 100)
        : 0;
    const canReopen =
        project.status === "COMPLETED" &&
        project.members?.[0]?.role === "OWNER";
    const confirmReopen = async () => {
        try {
            setIsReopening(true);
            await reopenProject(project.id);
            const updatedProject = await getProjectById(project.id);
            setProject(updatedProject);
            setShowReopenModal(false);
        } catch (error) {
            console.error("Failed to reopen project:", error);
        } finally {
            setIsReopening(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
            <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8 animate-fade-in">
                {project.status === "COMPLETED" && (
                    <section
                        role="status"
                        className="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200 sm:flex-row sm:items-center sm:justify-between"
                    >
                        <p className="text-sm">{t.projects.readOnlyNotice}</p>
                        {canReopen && (
                            <button
                                type="button"
                                onClick={() => setShowReopenModal(true)}
                                className="shrink-0 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                            >
                                {t.projects.reopenProject}
                            </button>
                        )}
                    </section>
                )}
                <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white/80 shadow-[0_20px_45px_rgba(15,23,42,0.08)] backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/80">
                    <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 p-6 sm:p-8 lg:p-10">
                        <div className="flex flex-col gap-6">
                            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                                <div className="flex items-center gap-3">
                                    <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.28em] text-indigo-50">
                                        {t.projects.projectDetail}
                                    </span>
                                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] ${statusTone}`}>
                                        {statusLabel}
                                    </span>
                                </div>

                                <div className="text-sm text-indigo-100">
                                    {new Date(project.createdAt).toLocaleDateString(
                                        language === "vi" ? "vi-VN" : "en-US"
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
                                <div className="max-w-2xl">
                                    <h1 className="text-3xl font-bold text-white sm:text-4xl lg:text-[2.6rem]">
                                        {project.name}
                                    </h1>
                                    <p className="mt-4 max-w-xl text-sm leading-7 text-indigo-100 sm:text-base">
                                        {project.description || t.projects.noDescription}
                                    </p>
                                </div>

                                <div className="flex flex-wrap justify-start gap-2 xl:justify-end">
                                    <button
                                        data-testid="open-scrum-board"
                                        onClick={() => navigate(`/projects/${id}/board`)}
                                        className="rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_10px_25px_rgba(79,70,229,0.25)] transition hover:opacity-95"
                                    >
                                        {t.projects.openScrumBoard}
                                    </button>
                                    <button
                                        onClick={() => navigate(`/projects/${id}/backlog`)}
                                        className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                                    >
                                        {t.projects.goToBacklog}
                                    </button>
                                    <button
                                        onClick={() => navigate(`/projects/${id}/sprints`)}
                                        className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200 dark:hover:bg-emerald-500/20"
                                    >
                                        {t.projects.goToSprints}
                                    </button>
                                    <button
                                        onClick={() => navigate(`/projects/${id}/members`)}
                                        className="rounded-xl border border-violet-200 bg-violet-50 px-4 py-2.5 text-sm font-semibold text-violet-700 transition hover:bg-violet-100 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-200 dark:hover:bg-violet-500/20"
                                    >
                                        {t.projects.projectMembers}
                                    </button>
                                    <button
                                        onClick={() => navigate(`/projects/${project.id}/documents`)}
                                        className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200 dark:hover:bg-rose-500/20"
                                    >
                                        Documents
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-4 border-t border-slate-200 bg-slate-50/80 p-5 dark:border-slate-700 dark:bg-slate-800/70 sm:grid-cols-2 lg:grid-cols-4 lg:p-6">
                        {[
                            { label: t.projects.status, value: statusLabel },
                            { label: t.projects.delivery, value: `${deliveryProgress}%` },
                            { label: t.projects.created, value: new Date(project.createdAt).toLocaleDateString(language === "vi" ? "vi-VN" : "en-US") },
                            { label: t.projects.teamMembers, value: memberCount },
                        ].map((item) => (
                            <div key={item.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/80">
                                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                                    {item.label}
                                </p>
                                <p className="mt-3 text-lg font-semibold text-slate-800 dark:text-white">
                                    {item.value}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
                    <div className="rounded-[28px] border border-slate-200 bg-white/90 p-6 shadow-sm backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/80">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-blue-600 dark:text-blue-400">
                                    {t.projects.overview}
                                </p>
                                <h2 className="mt-2 text-xl font-bold text-slate-800 dark:text-white">
                                    {t.projects.whatAbout}
                                </h2>
                            </div>
                            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                                {activeSprints} {t.projects.activeSprints}
                            </span>
                        </div>

                        <div className="mt-6 space-y-5">
                            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/80">
                                <div className="flex items-center justify-between gap-3 text-sm">
                                    <span className="font-medium text-slate-700 dark:text-slate-200">
                                        {t.projects.delivery}
                                    </span>
                                    <span className="font-semibold text-slate-900 dark:text-white">
                                        {completedTasks} / {totalTasks}
                                    </span>
                                </div>
                                <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500"
                                        style={{ width: `${deliveryProgress}%` }}
                                    />
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/80">
                                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                        {t.projects.tasks}
                                    </p>
                                    <p className="mt-2 text-base font-semibold text-slate-800 dark:text-white">
                                        {completedTasks} / {totalTasks}
                                    </p>
                                </div>
                                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/80">
                                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                        {t.projects.sprints}
                                    </p>
                                    <p className="mt-2 text-base font-semibold text-slate-800 dark:text-white">
                                        {completedSprints} / {totalSprints}
                                    </p>
                                </div>
                            </div>

                            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/80">
                                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                    {t.projects.description}
                                </p>
                                <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
                                    {project.description || t.projects.noDescriptionYet}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-[28px] border border-slate-200 bg-white/90 p-6 shadow-sm backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/80">
                        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500 dark:text-slate-400">
                            {t.projects.quickInfo}
                        </p>

                        <div className="mt-6 space-y-4">
                            {[
                                { title: t.projects.status, value: statusLabel },
                                { title: t.projects.teamMembers, value: memberCount },
                                { title: t.projects.activeSprints, value: activeSprints },
                            ].map((item) => (
                                <div key={item.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/80">
                                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                        {item.title}
                                    </p>
                                    <p className="mt-2 text-sm font-semibold text-slate-800 dark:text-white">
                                        {item.value}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <ActivityTimeline
                    projectId={project.id}
                    language={language}
                    translations={t.projectActivity}
                />
            </main>
            <ReopenProjectModal
                isOpen={showReopenModal}
                project={project}
                loading={isReopening}
                onCancel={() => {
                    if (!isReopening) {
                        setShowReopenModal(false);
                    }
                }}
                onConfirm={confirmReopen}
            />
        </div>
    );
};

export default ProjectDetail;