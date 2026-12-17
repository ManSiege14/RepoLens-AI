package com.repolens.analysis.snapshot.persistence;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.repolens.analysis.architecture.ArchitectureAnalysis;
import com.repolens.analysis.health.RepositoryHealthAnalysis;
import com.repolens.analysis.snapshot.RepositorySnapshotAnalysis;
import com.repolens.analysis.snapshot.RepositoryStructure;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Set;

@Component
public class RepositorySnapshotAnalysisMapper {

    private final ObjectMapper objectMapper;

    public RepositorySnapshotAnalysisMapper(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    public RepositorySnapshotAnalysisEntity toEntity(
            RepositorySnapshotAnalysis analysis
    ) {
        return toEntity(
                analysis,
                new RepositorySnapshotAnalysisEntity()
        );
    }

    public RepositorySnapshotAnalysisEntity toEntity(
            RepositorySnapshotAnalysis analysis,
            RepositorySnapshotAnalysisEntity entity
    ) {
        if (analysis == null) {
            throw new IllegalArgumentException(
                    "Analysis must not be null"
            );
        }

        if (entity == null) {
            throw new IllegalArgumentException(
                    "Entity must not be null"
            );
        }

        entity.setReadmePresent(analysis.readmePresent());
        entity.setDockerPresent(analysis.dockerPresent());
        entity.setGithubActionsPresent(
                analysis.githubActionsPresent()
        );
        entity.setLicensePresent(analysis.licensePresent());

        entity.setBuildTools(analysis.buildTools());
        entity.setLanguages(analysis.languages());

        entity.setTotalFiles(
                analysis.structure().totalFiles()
        );
        entity.setTotalDirectories(
                analysis.structure().totalDirectories()
        );
        entity.setSourceFiles(
                analysis.structure().sourceFiles()
        );
        entity.setDocumentationFiles(
                analysis.structure().documentationFiles()
        );
        entity.setConfigurationFiles(
                analysis.structure().configurationFiles()
        );

        entity.setPrimaryArchitecture(
                analysis.architecture().primaryArchitecture()
        );

        entity.setHealthScore(
                analysis.health().score()
        );
        entity.setHealthGrade(
                analysis.health().grade()
        );

        entity.setArchitectureData(
                writeJson(analysis.architecture())
        );

        entity.setHealthData(
                writeJson(analysis.health())
        );

        return entity;
    }

    public RepositorySnapshotAnalysis fromEntity(
            RepositorySnapshotAnalysisEntity entity
    ) {
        if (entity == null) {
            throw new IllegalArgumentException("Entity must not be null");
        }

        ArchitectureAnalysis architecture = readJson(
                entity.getArchitectureData(),
                ArchitectureAnalysis.class
        );

        if (architecture == null) {
            architecture = new ArchitectureAnalysis(
                    entity.getPrimaryArchitecture(),
                    List.of(),
                    List.of()
            );
        }

        RepositoryHealthAnalysis health = readJson(
                entity.getHealthData(),
                RepositoryHealthAnalysis.class
        );

        if (health == null) {
            health = new RepositoryHealthAnalysis(
                    entity.getHealthScore(),
                    entity.getHealthGrade(),
                    List.of()
            );
        }

        return new RepositorySnapshotAnalysis(
                entity.isReadmePresent(),
                entity.isDockerPresent(),
                entity.isGithubActionsPresent(),
                entity.isLicensePresent(),
                entity.getBuildTools() == null ? Set.of() : Set.copyOf(entity.getBuildTools()),
                entity.getLanguages() == null ? Set.of() : Set.copyOf(entity.getLanguages()),
                new RepositoryStructure(
                        entity.getTotalFiles(),
                        entity.getTotalDirectories(),
                        entity.getSourceFiles(),
                        entity.getDocumentationFiles(),
                        entity.getConfigurationFiles()
                ),
                architecture,
                health
        );
    }

    private String writeJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException(
                    "Failed to serialize snapshot analysis",
                    exception
            );
        }
    }

    private <T> T readJson(String raw, Class<T> type) {
        if (raw == null || raw.isBlank()) {
            return null;
        }

        try {
            return objectMapper.readValue(raw, type);
        } catch (JsonProcessingException exception) {
            return null;
        }
    }
}