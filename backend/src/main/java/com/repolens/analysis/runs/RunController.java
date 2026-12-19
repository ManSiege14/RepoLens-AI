package com.repolens.analysis.runs;

import java.util.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.JsonProcessingException;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class RunController {
    private final AnalysisRuns runs;
    private final ObjectMapper json;

    public RunController(AnalysisRuns runs, ObjectMapper json) {
        this.runs = runs;
        this.json = json;
    }

    @PostMapping("/repositories/{repository}/runs")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public Map<String,UUID> enqueue(@PathVariable UUID repository) {
        return Map.of("id", runs.enqueue(repository));
    }

    @GetMapping("/repositories/{repository}/runs")
    public List<Map<String,Object>> history(@PathVariable UUID repository) {
        return runs.history(repository);
    }

    @GetMapping("/reports/{id}")
    public Map<String,Object> report(@PathVariable UUID id) throws JsonProcessingException {
        var report = runs.report(id);
        report.put("payload", json.readTree((String) report.get("payload")));
        return report;
    }

    @ExceptionHandler(EmptyResultDataAccessException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public Map<String,String> missing() { return Map.of("message","Repository or report not found."); }
}
