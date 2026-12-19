package com.repolens.analysis.runs;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.eclipse.jgit.api.Git;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class AnalysisRunsTest {
    @Autowired AnalysisRuns runs;
    @Autowired RunWorker worker;
    @Autowired JdbcTemplate db;
    @Autowired ObjectMapper json;

    @Test
    void preservesReportsAndFileEvidenceAcrossRepeatedScans(@TempDir Path directory) throws Exception {
        UUID repo = UUID.randomUUID();
        String url = directory.toUri().toString();
        db.update("""
            INSERT INTO repositories(id,github_repository_id,owner,name,full_name,html_url)
            VALUES(?,123,'test','sample','test/sample',?)
            """, repo, url);

        try (Git git = Git.init().setDirectory(directory.toFile()).call()) {
            Files.writeString(directory.resolve("README.md"), "Sample");
            git.add().addFilepattern(".").call();
            String firstSha = git.commit().setAuthor("Test", "test@example.invalid").setMessage("Initial").call().name();

            UUID first = runs.enqueue(repo);
            assertEquals(first, runs.enqueue(repo));
            worker.next();
            var original = runs.report(first);
            assertEquals(firstSha, original.get("commit_sha"));

            Path workflows = Files.createDirectories(directory.resolve(".github/workflows"));
            Files.writeString(workflows.resolve("ci.yml"), "name: CI");
            git.add().addFilepattern(".").call();
            String nextSha = git.commit().setAuthor("Test", "test@example.invalid").setMessage("Add CI").call().name();
            UUID second = runs.enqueue(repo);
            worker.next();
            var updated = runs.report(second);
            assertEquals(nextSha, updated.get("commit_sha"));
            var evidence = json.readTree((String) updated.get("payload")).path("evidence");
            assertEquals(".github/workflows/ci.yml", evidence.path("GitHub Actions").get(0).asText());

            UUID third = runs.enqueue(repo);
            worker.next();
            assertNotEquals(second, third);
            assertEquals(nextSha, runs.report(third).get("commit_sha"));
            assertEquals(original, runs.report(first));
            assertEquals(3, runs.history(repo).size());
        }
    }
}
