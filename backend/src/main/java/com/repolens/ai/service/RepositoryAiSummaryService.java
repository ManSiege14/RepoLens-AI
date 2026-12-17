package com.repolens.ai.service;

import com.repolens.ai.summary.AiRepositorySummary;
import com.repolens.ai.summary.AiSummaryService;
import com.repolens.ai.web.dto.AiSummaryResponse;
import com.repolens.analysis.snapshot.RepositorySnapshotAnalysis;
import com.repolens.analysis.snapshot.persistence.RepositorySnapshotAnalysisEntity;
import com.repolens.analysis.snapshot.persistence.RepositorySnapshotAnalysisMapper;
import com.repolens.analysis.snapshot.persistence.RepositorySnapshotAnalysisRepository;
import com.repolens.repository.domain.GitRepository;
import com.repolens.repository.persistence.GitRepositoryRepository;
import com.repolens.shared.exception.AiSummaryFailedException;
import com.repolens.shared.exception.AiUnavailableException;
import com.repolens.shared.exception.RepositoryNotFoundException;
import com.repolens.shared.exception.SnapshotAnalysisRequiredException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClientException;

import java.util.List;
import java.util.UUID;

@Service
public class RepositoryAiSummaryService {

    private final GitRepositoryRepository repositoryRepository;
    private final RepositorySnapshotAnalysisRepository snapshotAnalysisRepository;
    private final RepositorySnapshotAnalysisMapper snapshotAnalysisMapper;
    private final AiSummaryService aiSummaryService;

    public RepositoryAiSummaryService(
            GitRepositoryRepository repositoryRepository,
            RepositorySnapshotAnalysisRepository snapshotAnalysisRepository,
            RepositorySnapshotAnalysisMapper snapshotAnalysisMapper,
            AiSummaryService aiSummaryService
    ) {
        this.repositoryRepository = repositoryRepository;
        this.snapshotAnalysisRepository = snapshotAnalysisRepository;
        this.snapshotAnalysisMapper = snapshotAnalysisMapper;
        this.aiSummaryService = aiSummaryService;
    }

    @Transactional(readOnly = true)
    public AiSummaryResponse generate(UUID repositoryId) {
        GitRepository repository = repositoryRepository
                .findById(repositoryId)
                .orElseThrow(() ->
                        new RepositoryNotFoundException(
                                "Repository not found: " + repositoryId
                        )
                );

        RepositorySnapshotAnalysisEntity snapshotEntity =
                snapshotAnalysisRepository
                        .findByRepository(repository)
                        .orElseThrow(() ->
                                new SnapshotAnalysisRequiredException(
                                        "Run repository analysis before generating an AI summary."
                                )
                        );

        RepositorySnapshotAnalysis snapshot =
                snapshotAnalysisMapper.fromEntity(snapshotEntity);

        try {
            AiRepositorySummary summary = aiSummaryService.generateSummary(snapshot);
            return new AiSummaryResponse(
                    summary.summary(),
                    nullToEmpty(summary.strengths()),
                    nullToEmpty(summary.concerns()),
                    nullToEmpty(summary.recommendations())
            );
        } catch (RestClientException exception) {
            throw new AiSummaryFailedException(
                    "Gemini could not generate a summary. Check the backend's Gemini model and credentials.",
                    exception
            );
        } catch (IllegalStateException exception) {
            String message = exception.getMessage() == null
                    ? "AI is currently unavailable"
                    : exception.getMessage();

            if (message.toLowerCase().contains("unavailable")
                    || message.toLowerCase().contains("no ai provider")) {
                throw new AiUnavailableException(message);
            }

            throw new AiSummaryFailedException(
                    "AI provider returned an invalid summary.",
                    exception
            );
        }
    }

    private List<String> nullToEmpty(List<String> values) {
        return values == null ? List.of() : values;
    }
}
