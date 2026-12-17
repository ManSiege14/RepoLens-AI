package com.repolens.ai.web.dto;

import java.util.List;

public record AiSummaryResponse(
        String summary,
        List<String> strengths,
        List<String> concerns,
        List<String> recommendations
) {
}
