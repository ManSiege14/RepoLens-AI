package com.repolens.analysis.runs;

import java.util.UUID;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@EnableScheduling
public class RunWorker {
    private final JdbcTemplate db;
    private final AnalysisRuns runs;

    public RunWorker(JdbcTemplate db, AnalysisRuns runs) {
        this.db = db;
        this.runs = runs;
    }

    @Scheduled(fixedDelay = 2000)
    public void next() {
        // Active workers hold a row lock throughout the scan. A crashed worker releases it.
        db.update("""
            UPDATE analysis_runs SET status='FAILED',completed_at=now(),failure_message='Worker interrupted. Retry analysis.'
            WHERE id IN (SELECT id FROM analysis_runs WHERE status='RUNNING'
                AND started_at < now()-interval '10 minutes' FOR UPDATE SKIP LOCKED)
            """);
        var claimed = db.queryForList("""
            UPDATE analysis_runs SET status='RUNNING',started_at=now() WHERE id=(
                SELECT id FROM analysis_runs WHERE status='QUEUED' ORDER BY created_at,id
                LIMIT 1 FOR UPDATE SKIP LOCKED) RETURNING id
            """, UUID.class);
        if (claimed.isEmpty()) return;
        UUID id = claimed.getFirst();
        try {
            runs.execute(id);
        } catch (RuntimeException e) {
            LoggerFactory.getLogger(getClass()).warn("Analysis run {} failed", id, e);
            db.update("UPDATE analysis_runs SET status='FAILED',completed_at=now(),failure_message=? WHERE id=? AND status='RUNNING'",
                    "Analysis failed. Check repository availability and retry.", id);
        }
    }
}
