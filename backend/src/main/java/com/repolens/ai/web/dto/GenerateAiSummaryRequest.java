package com.repolens.ai.web.dto;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record GenerateAiSummaryRequest(

        @NotNull
        UUID repositoryId

) {
}
