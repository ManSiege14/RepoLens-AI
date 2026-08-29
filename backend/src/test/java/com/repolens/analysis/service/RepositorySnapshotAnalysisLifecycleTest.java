package com.repolens.analysis.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.repolens.analysis.RepositoryAnalysisOrchestrator;
import com.repolens.analysis.architecture.ArchitectureAnalysis;
import com.repolens.analysis.architecture.ArchitectureType;
import com.repolens.analysis.clone.RepositoryCloner;
import com.repolens.analysis.detector.BuildTool;
import com.repolens.analysis.detector.BuildToolDetector;
import com.repolens.analysis.detector.FrameworkDetector;
import com.repolens.analysis.detector.InfrastructureDetector;
import com.repolens.analysis.detector.LanguageDetector;
import com.repolens.analysis.detector.ProgrammingLanguage;
import com.repolens.analysis.health.HealthGrade;
import com.repolens.analysis.health.RepositoryHealthAnalysis;
import com.repolens.analysis.persistence.RepositoryAnalysisRepository;
import com.repolens.analysis.scanner.FileScanner;
import com.repolens.analysis.scanner.ScannedRepository;
import com.repolens.analysis.snapshot.RepositorySnapshot;
import com.repolens.analysis.snapshot.RepositorySnapshotAnalysis;
import com.repolens.analysis.snapshot.RepositorySnapshotBuilder;
import com.repolens.analysis.snapshot.RepositoryStructure;
import com.repolens.analysis.snapshot.persistence.RepositorySnapshotAnalysisEntity;
import com.repolens.analysis.snapshot.persistence.RepositorySnapshotAnalysisMapper;
import com.repolens.analysis.snapshot.persistence.RepositorySnapshotAnalysisRepository;
import com.repolens.repository.domain.GitRepository;
import com.repolens.repository.persistence.GitRepositoryRepository;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import java.nio.file.Path;
import java.util.List;
import java.util.Set;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class RepositorySnapshotAnalysisLifecycleTest {

    private static final String REPOSITORY_URL =
            "https://github.com/example/repository";

    @Autowired
    private GitRepositoryRepository gitRepositoryRepository;

    @Autowired
    private RepositoryAnalysisRepository repositoryAnalysisRepository;

    @Autowired
    private RepositorySnapshotAnalysisRepository snapshotAnalysisRepository;

    @Autowired
    private EntityManager entityManager;

    @Test
    void shouldUpdateExistingSnapshotAnalysisOnRepeatedAnalysis() {
        GitRepository repository = saveRepository();
        RepositoryAnalysisService service = createService(
                firstSnapshotAnalysis(),
                updatedSnapshotAnalysis()
        );

        service.analyze(REPOSITORY_URL);
        entityManager.flush();
        entityManager.clear();

        RepositorySnapshotAnalysisEntity firstSnapshot =
                snapshotAnalysisRepository
                        .findByRepository(repository)
                        .orElseThrow();
        UUID snapshotId = firstSnapshot.getId();
        assertEquals(60, firstSnapshot.getHealthScore());

        service.analyze(REPOSITORY_URL);
        entityManager.flush();
        entityManager.clear();

        RepositorySnapshotAnalysisEntity updatedSnapshot =
                snapshotAnalysisRepository
                        .findByRepository(repository)
                        .orElseThrow();

        Long snapshotCount = entityManager.createQuery(
                        "select count(snapshot) "
                                + "from RepositorySnapshotAnalysisEntity snapshot "
                                + "where snapshot.repository.id = :repositoryId",
                        Long.class
                )
                .setParameter("repositoryId", repository.getId())
                .getSingleResult();

        assertEquals(1L, snapshotCount);
        assertEquals(snapshotId, updatedSnapshot.getId());
        assertEquals(90, updatedSnapshot.getHealthScore());
        assertEquals(Set.of(BuildTool.GRADLE), updatedSnapshot.getBuildTools());
    }

    private GitRepository saveRepository() {
        GitRepository repository = new GitRepository();
        repository.setGithubRepositoryId(98765L);
        repository.setOwner("example");
        repository.setName("repository");
        repository.setFullName("example/repository");
        repository.setHtmlUrl(REPOSITORY_URL);
        repository.setDefaultBranch("main");
        repository.setVisibility("public");
        repository.setStars(0);
        repository.setForks(0);
        return gitRepositoryRepository.saveAndFlush(repository);
    }

    private RepositoryAnalysisService createService(
            RepositorySnapshotAnalysis firstAnalysis,
            RepositorySnapshotAnalysis secondAnalysis
    ) {
        Path repositoryPath = Path.of("repository");
        ScannedRepository scannedRepository =
                new ScannedRepository(repositoryPath, List.of());
        RepositorySnapshot snapshot = new RepositorySnapshot(
                repositoryPath,
                List.of(),
                List.of()
        );

        RepositoryCloner repositoryCloner = mock(RepositoryCloner.class);
        FileScanner fileScanner = mock(FileScanner.class);
        BuildToolDetector buildToolDetector = mock(BuildToolDetector.class);
        FrameworkDetector frameworkDetector = mock(FrameworkDetector.class);
        InfrastructureDetector infrastructureDetector =
                mock(InfrastructureDetector.class);
        LanguageDetector languageDetector = mock(LanguageDetector.class);
        RepositorySnapshotBuilder snapshotBuilder =
                mock(RepositorySnapshotBuilder.class);
        RepositoryAnalysisOrchestrator orchestrator =
                mock(RepositoryAnalysisOrchestrator.class);

        when(repositoryCloner.cloneRepository(REPOSITORY_URL))
                .thenReturn(repositoryPath);
        when(fileScanner.scan(repositoryPath)).thenReturn(scannedRepository);
        when(buildToolDetector.detect(scannedRepository)).thenReturn(Set.of());
        when(frameworkDetector.detect(scannedRepository)).thenReturn(Set.of());
        when(infrastructureDetector.detect(scannedRepository))
                .thenReturn(Set.of());
        when(languageDetector.detect(scannedRepository)).thenReturn(Set.of());
        when(snapshotBuilder.build(repositoryPath)).thenReturn(snapshot);
        when(orchestrator.analyze(snapshot))
                .thenReturn(firstAnalysis, secondAnalysis);

        return new DefaultRepositoryAnalysisService(
                repositoryCloner,
                fileScanner,
                buildToolDetector,
                frameworkDetector,
                infrastructureDetector,
                languageDetector,
                gitRepositoryRepository,
                repositoryAnalysisRepository,
                snapshotBuilder,
                orchestrator,
                snapshotAnalysisRepository,
                new RepositorySnapshotAnalysisMapper(new ObjectMapper())
        );
    }

    private RepositorySnapshotAnalysis firstSnapshotAnalysis() {
        return snapshotAnalysis(60, Set.of(BuildTool.MAVEN));
    }

    private RepositorySnapshotAnalysis updatedSnapshotAnalysis() {
        return snapshotAnalysis(90, Set.of(BuildTool.GRADLE));
    }

    private RepositorySnapshotAnalysis snapshotAnalysis(
            int healthScore,
            Set<BuildTool> buildTools
    ) {
        return new RepositorySnapshotAnalysis(
                true,
                false,
                false,
                false,
                buildTools,
                Set.of(ProgrammingLanguage.JAVA),
                new RepositoryStructure(10, 2, 5, 1, 2),
                new ArchitectureAnalysis(
                        ArchitectureType.LAYERED,
                        List.of(ArchitectureType.LAYERED),
                        List.of()
                ),
                new RepositoryHealthAnalysis(
                        healthScore,
                        HealthGrade.GOOD,
                        List.of()
                )
        );
    }
}
