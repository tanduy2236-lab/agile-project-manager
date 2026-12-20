-- CreateIndex
CREATE INDEX "sprints_project_id_status_id_idx" ON "sprints"("project_id", "status", "id");

-- CreateIndex
CREATE INDEX "tasks_project_id_sprint_id_column_id_position_idx" ON "tasks"("project_id", "sprint_id", "column_id", "position");
