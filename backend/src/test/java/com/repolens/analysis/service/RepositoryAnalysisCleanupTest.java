package com.repolens.analysis.service;

import com.repolens.analysis.RepositoryAnalysisOrchestrator;
import com.repolens.analysis.clone.RepositoryCloner;
import com.repolens.analysis.detector.BuildToolDetector;
import com.repolens.analysis.detector.FrameworkDetector;
import com.repolens.analysis.detector.InfrastructureDetector;
import com.repolens.analysis.detector.LanguageDetector;
import com.repolens.analysis.persistence.RepositoryAnalysisRepository;
import com.repolens.analysis.scanner.FileScanner;
import com.repolens.analysis.snapshot.RepositorySnapshotBuilder;
import com.repolens.analysis.snapshot.persistence.RepositorySnapshotAnalysisMapper;
import com.repolens.analysis.snapshot.persistence.RepositorySnapshotAnalysisRepository;
import com.repolens.repository.persistence.GitRepositoryRepository;
import org.junit.jupiter.api.Test;

import java.nio.file.Files;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

class RepositoryAnalysisCleanupTest {

    private static final String REPOSITORY_URL =
            "https://github.com/example/repository";

    @Test
    void shouldDeleteTemporaryRepositoryWhenAnalysisFails()
            throws Exception {

        Path temporaryRepository =
                Files.createTempDirectory("repolens-test-");

        RepositoryCloner repositoryCloner =
                mock(RepositoryCloner.class);

        FileScanner fileScanner =
                mock(FileScanner.class);

        when(repositoryCloner.cloneRepository(REPOSITORY_URL))
                .thenReturn(temporaryRepository);

        when(fileScanner.scan(temporaryRepository))
                .thenThrow(new RuntimeException("scan failed"));

        DefaultRepositoryAnalysisService service =
                new DefaultRepositoryAnalysisService(
                        repositoryCloner,
                        fileScanner,
                        mock(BuildToolDetector.class),
                        mock(FrameworkDetector.class),
                        mock(InfrastructureDetector.class),
                        mock(LanguageDetector.class),
                        mock(GitRepositoryRepository.class),
                        mock(RepositoryAnalysisRepository.class),
                        mock(RepositorySnapshotBuilder.class),
                        mock(RepositoryAnalysisOrchestrator.class),
                        mock(RepositorySnapshotAnalysisRepository.class),
                        mock(RepositorySnapshotAnalysisMapper.class)
                );

        assertThrows(
                RuntimeException.class,
                () -> service.analyze(REPOSITORY_URL)
        );

        assertFalse(Files.exists(temporaryRepository));
    }
}