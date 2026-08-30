package com.repolens.analysis.service;

import com.repolens.analysis.RepositoryAnalysisOrchestrator;
import com.repolens.analysis.clone.RepositoryCloner;
import com.repolens.analysis.detector.BuildToolDetector;
import com.repolens.analysis.detector.FrameworkDetector;
import com.repolens.analysis.detector.InfrastructureDetector;
import com.repolens.analysis.detector.LanguageDetector;
import com.repolens.analysis.model.RepositoryAnalysis;
import com.repolens.analysis.persistence.RepositoryAnalysisEntity;
import com.repolens.analysis.persistence.RepositoryAnalysisRepository;
import com.repolens.analysis.scanner.FileScanner;
import com.repolens.analysis.scanner.ScannedRepository;
import com.repolens.analysis.snapshot.RepositorySnapshot;
import com.repolens.analysis.snapshot.RepositorySnapshotAnalysis;
import com.repolens.analysis.snapshot.RepositorySnapshotBuilder;
import com.repolens.analysis.snapshot.persistence.RepositorySnapshotAnalysisEntity;
import com.repolens.analysis.snapshot.persistence.RepositorySnapshotAnalysisMapper;
import com.repolens.analysis.snapshot.persistence.RepositorySnapshotAnalysisRepository;
import com.repolens.repository.domain.GitRepository;
import com.repolens.repository.persistence.GitRepositoryRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.Comparator;

@Service
@Transactional
public class DefaultRepositoryAnalysisService
        implements RepositoryAnalysisService {

    private static final Logger log =
            LoggerFactory.getLogger(DefaultRepositoryAnalysisService.class);

    private final RepositoryCloner repositoryCloner;
    private final FileScanner fileScanner;
    private final BuildToolDetector buildToolDetector;
    private final FrameworkDetector frameworkDetector;
    private final InfrastructureDetector infrastructureDetector;
    private final LanguageDetector languageDetector;
    private final GitRepositoryRepository gitRepositoryRepository;
    private final RepositoryAnalysisRepository repositoryAnalysisRepository;

    private final RepositorySnapshotBuilder repositorySnapshotBuilder;
    private final RepositoryAnalysisOrchestrator repositoryAnalysisOrchestrator;
    private final RepositorySnapshotAnalysisRepository snapshotAnalysisRepository;
    private final RepositorySnapshotAnalysisMapper snapshotAnalysisMapper;

    public DefaultRepositoryAnalysisService(
            RepositoryCloner repositoryCloner,
            FileScanner fileScanner,
            BuildToolDetector buildToolDetector,
            FrameworkDetector frameworkDetector,
            InfrastructureDetector infrastructureDetector,
            LanguageDetector languageDetector,
            GitRepositoryRepository gitRepositoryRepository,
            RepositoryAnalysisRepository repositoryAnalysisRepository,
            RepositorySnapshotBuilder repositorySnapshotBuilder,
            RepositoryAnalysisOrchestrator repositoryAnalysisOrchestrator,
            RepositorySnapshotAnalysisRepository snapshotAnalysisRepository,
            RepositorySnapshotAnalysisMapper snapshotAnalysisMapper
    ) {
        this.repositoryCloner = repositoryCloner;
        this.fileScanner = fileScanner;
        this.buildToolDetector = buildToolDetector;
        this.frameworkDetector = frameworkDetector;
        this.infrastructureDetector = infrastructureDetector;
        this.languageDetector = languageDetector;
        this.gitRepositoryRepository = gitRepositoryRepository;
        this.repositoryAnalysisRepository = repositoryAnalysisRepository;
        this.repositorySnapshotBuilder = repositorySnapshotBuilder;
        this.repositoryAnalysisOrchestrator = repositoryAnalysisOrchestrator;
        this.snapshotAnalysisRepository = snapshotAnalysisRepository;
        this.snapshotAnalysisMapper = snapshotAnalysisMapper;
    }

    @Override
    public RepositoryAnalysis analyze(String repositoryUrl) {

        Path repositoryPath =
                repositoryCloner.cloneRepository(repositoryUrl);

        try {

            /*
             * Existing analysis pipeline.
             */
            ScannedRepository scannedRepository =
                    fileScanner.scan(repositoryPath);

            RepositoryAnalysis analysis =
                    new RepositoryAnalysis(
                            buildToolDetector.detect(scannedRepository),
                            frameworkDetector.detect(scannedRepository),
                            infrastructureDetector.detect(scannedRepository),
                            languageDetector.detect(scannedRepository)
                    );

            /*
             * New RepoLens snapshot-analysis pipeline.
             */
            RepositorySnapshot snapshot =
                    repositorySnapshotBuilder.build(repositoryPath);

            RepositorySnapshotAnalysis snapshotAnalysis =
                    repositoryAnalysisOrchestrator.analyze(snapshot);

            if (snapshotAnalysis == null) {
                throw new IllegalStateException(
                        "Repository snapshot analysis must not be null"
                );
            }

            /*
             * The repository must already exist because analysis results
             * are persisted against the imported GitRepository.
             */
            GitRepository repository =
                    gitRepositoryRepository
                            .findByHtmlUrl(repositoryUrl)
                            .orElseThrow(() ->
                                    new IllegalArgumentException(
                                            "Repository must be imported before analysis."
                                    )
                            );

            /*
             * Persist snapshot analysis.
             *
             * There is a unique repository_id constraint on
             * repository_snapshot_analysis, so repeated analysis runs
             * update the existing entity instead of creating duplicates.
             */
            RepositorySnapshotAnalysisEntity snapshotAnalysisEntity =
                    snapshotAnalysisRepository
                            .findByRepository(repository)
                            .orElseGet(() -> {
                                RepositorySnapshotAnalysisEntity entity =
                                        new RepositorySnapshotAnalysisEntity();

                                entity.setRepository(repository);

                                return entity;
                            });

            snapshotAnalysisEntity.setAnalyzedAt(Instant.now());

            snapshotAnalysisMapper.toEntity(
                    snapshotAnalysis,
                    snapshotAnalysisEntity
            );

            snapshotAnalysisRepository.save(snapshotAnalysisEntity);

            /*
             * Existing persistence pipeline.
             */
            RepositoryAnalysisEntity analysisEntity =
                    repositoryAnalysisRepository
                            .findByRepository(repository)
                            .orElseGet(() -> {
                                RepositoryAnalysisEntity entity =
                                        new RepositoryAnalysisEntity();

                                entity.setRepository(repository);

                                return entity;
                            });

            analysisEntity.setAnalyzedAt(Instant.now());
            analysisEntity.setBuildTools(analysis.buildTools());
            analysisEntity.setFrameworks(analysis.frameworks());
            analysisEntity.setInfrastructure(analysis.infrastructure());
            analysisEntity.setLanguages(analysis.languages());

            repositoryAnalysisRepository.save(analysisEntity);

            return analysis;

        } finally {

            deleteRepositoryDirectory(repositoryPath);
        }
    }

    private void deleteRepositoryDirectory(Path repositoryPath) {

        if (repositoryPath == null || !Files.exists(repositoryPath)) {
            return;
        }

       try (var paths = Files.walk(repositoryPath)) {

    paths.sorted(Comparator.reverseOrder())
            .forEach(path -> {
                try {
                    Files.deleteIfExists(path);
                } catch (IOException e) {
                    log.warn(
                            "Failed to delete temporary repository path: {}",
                            path,
                            e
                    );
                }
            });

} catch (IOException e) {
            log.warn(
                    "Failed to clean temporary repository directory: {}",
                    repositoryPath,
                    e
            );
        }
    }
}