ALTER TABLE analysis_runs DROP CONSTRAINT uk_analysis_repository_commit_rie,
    ALTER COLUMN commit_sha DROP NOT NULL,
    ADD COLUMN report jsonb;
CREATE UNIQUE INDEX analysis_runs_active_repository ON analysis_runs(repository_id)
    WHERE status IN ('QUEUED', 'RUNNING');
CREATE INDEX analysis_runs_history ON analysis_runs(repository_id, created_at DESC);
