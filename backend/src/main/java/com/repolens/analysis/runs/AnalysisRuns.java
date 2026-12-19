package com.repolens.analysis.runs;

import com.repolens.analysis.scanner.ScannedRepository;
import com.repolens.analysis.detector.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.repolens.analysis.model.RepositoryAnalysis;
import com.repolens.analysis.service.DefaultRepositoryAnalysisService;
import com.repolens.analysis.service.RepositoryAnalysisService;
import com.repolens.analysis.snapshot.*;
import com.repolens.repository.domain.GitRepository;
import org.eclipse.jgit.api.Git;
import org.springframework.context.annotation.Primary;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.io.IOException;
import java.util.*;

@Service
@Primary
public class AnalysisRuns implements RepositoryAnalysisService {
    private final JdbcTemplate db;
    private final DefaultRepositoryAnalysisService scanner;
    private final ObjectMapper json;
    private final LanguageDetector languages;
    private final BuildToolDetector builds;
    private final InfrastructureDetector infra;
    private final FrameworkDetector frameworks;

    public AnalysisRuns(JdbcTemplate db, DefaultRepositoryAnalysisService scanner, ObjectMapper json,
                        LanguageDetector languages, BuildToolDetector builds,
                        InfrastructureDetector infra, FrameworkDetector frameworks) {
        this.db = db;
        this.scanner = scanner;
        this.json = json;
        this.languages = languages;
        this.builds = builds;
        this.infra = infra;
        this.frameworks = frameworks;
    }

    @Override
    @Transactional
    public RepositoryAnalysis analyze(String url) {
        return scan(url, null);
    }

    @Transactional
    public void execute(UUID id) {
        var urls = db.queryForList("""
                SELECT r.html_url FROM analysis_runs a JOIN repositories r ON r.id=a.repository_id
                WHERE a.id=? AND a.status='RUNNING' FOR UPDATE OF a
                """, String.class, id);
        if (urls.isEmpty()) return;
        scan(urls.getFirst(), id);
    }

    private RepositoryAnalysis scan(String url, UUID id) {
        // Serialize updates to the latest snapshot across both analysis entry points.
        db.queryForList("SELECT pg_advisory_xact_lock(hashtextextended(?,0))", url);
        return scanner.analyze(url, (repo, scanned, stack, snapshot, facts) ->
                save(id, repo, scanned, stack, snapshot, facts));
    }

    private void save(UUID id, GitRepository repo, ScannedRepository scanned, RepositoryAnalysis stack,
                      RepositorySnapshot snapshot, RepositorySnapshotAnalysis facts) {
        try (Git git = Git.open(scanned.root().toFile())) {
            String sha = git.getRepository().resolve("HEAD").name();
            var evidence = new TreeMap<String, List<String>>();
            for (var file : scanned.files()) {
                var single = new ScannedRepository(scanned.root(), List.of(file));
                String relative = file.relativePath().toString().replace('\\', '/');
                for (var detections : List.of(languages.detect(single), builds.detect(single),
                        frameworks.detect(single), infra.detect(single))) {
                    for (var detection : detections) {
                        var paths = evidence.computeIfAbsent(detection.name(), k -> new ArrayList<>());
                        if (paths.size() < 10) paths.add(relative);
                    }
                }
            }
            for (var file : snapshot.files()) {
                String relative = file.relativePath().replace('\\', '/');
                String label = switch (file.name().toLowerCase(Locale.ROOT)) {
                    case "readme.md" -> "README";
                    case "license", "license.md", "license.txt" -> "License";
                    case "dockerfile", "docker-compose.yml", "docker-compose.yaml" -> "Docker";
                    default -> relative.startsWith(".github/workflows/") ? "GitHub Actions" : null;
                };
                if (label != null) evidence.computeIfAbsent(label, k -> new ArrayList<>()).add(relative);
            }
            String report = json.writeValueAsString(Map.of("stack", stack, "snapshot", facts,
                    "repository", repo.getFullName(), "url", repo.getHtmlUrl(), "evidence", evidence));
            if (id == null) {
                db.update("""
                    INSERT INTO analysis_runs(id,repository_id,commit_sha,status,progress_percentage,
                    rie_version,completed_at,report) VALUES(?,?,?,'COMPLETED',100,'1',clock_timestamp(),?::jsonb)
                    """, UUID.randomUUID(), repo.getId(), sha, report);
            } else {
                db.update("""
                    UPDATE analysis_runs SET commit_sha=?, report=?::jsonb, status='COMPLETED',
                    progress_percentage=100,completed_at=clock_timestamp() WHERE id=?
                    """, sha, report, id);
            }
        } catch (IOException e) {
            throw new IllegalStateException("Could not save the analysis report", e);
        }
    }

    @Transactional
    public UUID enqueue(UUID repo) {
        db.queryForObject("SELECT id FROM repositories WHERE id=? FOR UPDATE", UUID.class, repo);
        var active = db.queryForList("SELECT id FROM analysis_runs WHERE repository_id=? AND status IN ('QUEUED','RUNNING')", UUID.class, repo);
        if (!active.isEmpty()) return active.getFirst();
        UUID id = UUID.randomUUID();
        db.update("INSERT INTO analysis_runs(id,repository_id,status,rie_version) VALUES(?,?,'QUEUED','1')", id, repo);
        return id;
    }

    public List<Map<String,Object>> history(UUID repo) {
        return db.queryForList("""
            SELECT id,status,created_at,completed_at,commit_sha,failure_message,report IS NOT NULL AS available
            FROM analysis_runs WHERE repository_id=? ORDER BY created_at DESC,id DESC
            """, repo);
    }

    public Map<String,Object> report(UUID id) {
        return db.queryForMap("""
            SELECT id,repository_id,commit_sha,completed_at,report::text AS payload FROM analysis_runs
            WHERE id=? AND status='COMPLETED' AND report IS NOT NULL
            """, id);
    }
}
