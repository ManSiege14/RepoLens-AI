package com.repolens.ai.web;

import com.repolens.ai.AiProvider;
import com.repolens.ai.AiService;
import com.repolens.ai.service.RepositoryAiSummaryService;
import com.repolens.ai.web.dto.AiStatusResponse;
import com.repolens.ai.web.dto.AiSummaryResponse;
import com.repolens.ai.web.dto.GenerateAiSummaryRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final AiService aiService;
    private final List<AiProvider> providers;
    private final RepositoryAiSummaryService repositoryAiSummaryService;

    public AiController(
            AiService aiService,
            List<AiProvider> providers,
            RepositoryAiSummaryService repositoryAiSummaryService
    ) {
        this.aiService = aiService;
        this.providers = providers;
        this.repositoryAiSummaryService = repositoryAiSummaryService;
    }

    @GetMapping("/status")
    public AiStatusResponse getStatus() {

        List<AiStatusResponse.ProviderStatusResponse> providerStatuses =
                providers.stream()
                        .map(provider ->
                                new AiStatusResponse.ProviderStatusResponse(
                                        provider.type(),
                                        provider.status()
                                )
                        )
                        .toList();

        return new AiStatusResponse(
                aiService.isAiAvailable(),
                providerStatuses
        );
    }

    @PostMapping("/summary")
    public AiSummaryResponse generateSummary(
            @Valid @RequestBody GenerateAiSummaryRequest request
    ) {
        return repositoryAiSummaryService.generate(request.repositoryId());
    }
}