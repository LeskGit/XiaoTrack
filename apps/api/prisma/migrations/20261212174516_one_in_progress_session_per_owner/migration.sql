-- CreateIndex
CREATE UNIQUE INDEX "workout_sessions_one_in_progress_per_owner" ON "workout_sessions"("owner_id") WHERE (status = 'IN_PROGRESS');
