package com.repolens.analysis.web;

import com.repolens.analysis.model.RepositoryAnalysis;
import com.repolens.analysis.service.RepositoryAnalysisService;
import com.repolens.analysis.web.dto.AnalyzeRepositoryRequest;
import com.repolens.analysis.web.dto.RepositoryAnalysisResponse;
import com.repolens.analysis.web.mapper.RepositoryAnalysisResponseMapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/analysis")
@Tag(
        name = "Analysis",
        description = "Analyze imported GitHub repositories"
)
public class AnalysisController {

    private final RepositoryAnalysisService repositoryAnalysisService;
    private final RepositoryAnalysisResponseMapper mapper;

    public AnalysisController(
            RepositoryAnalysisService repositoryAnalysisService,
            RepositoryAnalysisResponseMapper mapper
    ) {
        this.repositoryAnalysisService = repositoryAnalysisService;
        this.mapper = mapper;
    }

    @Operation(
            summary = "Analyze repository",
            description = "Runs repository and snapshot analysis for an imported GitHub repository"
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Repository analyzed successfully"
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Invalid analysis request"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Imported repository not found"
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "Repository analysis failed"
            )
    })
    @PostMapping
    public ResponseEntity<RepositoryAnalysisResponse> analyze(
            @Valid @RequestBody AnalyzeRepositoryRequest request
    ) {

        RepositoryAnalysis analysis =
                repositoryAnalysisService.analyze(
                        request.repositoryUrl()
                );

        return ResponseEntity.ok(
                mapper.toResponse(analysis)
        );
    }
}
