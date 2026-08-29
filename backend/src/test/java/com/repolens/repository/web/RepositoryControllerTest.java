package com.repolens.repository.web;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.repolens.github.client.GitHubApiException;
import com.repolens.github.model.GitHubRepositoryCoordinates;
import com.repolens.github.validation.GitHubRepositoryUrlParser;
import com.repolens.repository.domain.GitRepository;
import com.repolens.repository.service.RepositoryDetailsService;
import com.repolens.repository.service.RepositoryListService;
import com.repolens.repository.service.RepositoryService;
import com.repolens.repository.web.dto.AnalysisDetailsResponse;
import com.repolens.repository.web.dto.ImportRepositoryRequest;
import com.repolens.repository.web.dto.RepositoryDetailsResponse;
import com.repolens.repository.web.dto.RepositorySnapshotAnalysisResponse;
import com.repolens.shared.exception.InvalidGitHubUrlException;
import com.repolens.shared.exception.RepositoryNotFoundException;
import com.repolens.shared.web.mapper.PagedResponseMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Set;
import java.util.UUID;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(RepositoryController.class)
@Import(RepositoryControllerTest.TestConfig.class)
class RepositoryControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private RepositoryDetailsService repositoryDetailsService;

    @MockBean
    private RepositoryService repositoryService;

    @MockBean
    private GitHubRepositoryUrlParser gitHubRepositoryUrlParser;

    @MockBean
    private PagedResponseMapper pagedResponseMapper;

    @TestConfiguration
    static class TestConfig {

        @Bean
        RepositoryDetailsService repositoryDetailsService() {
            return mock(RepositoryDetailsService.class);
        }

        @Bean
        RepositoryListService repositoryListService() {
            return mock(RepositoryListService.class);
        }
    }

    @Test
    void shouldImportRepositorySuccessfully() throws Exception {

        ImportRepositoryRequest request = createRequest();
        GitHubRepositoryCoordinates coordinates = createCoordinates();
        GitRepository repository = createRepository();

        when(gitHubRepositoryUrlParser.parse(request.url()))
                .thenReturn(coordinates);

        when(repositoryService.importRepository(coordinates))
                .thenReturn(repository);

        mockMvc.perform(
                        post("/api/repositories/import")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(
                                        objectMapper.writeValueAsString(request)
                                )
                )
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.owner").value("octocat"))
                .andExpect(jsonPath("$.name").value("Hello-World"))
                .andExpect(
                        jsonPath("$.githubRepositoryId")
                                .value(12345)
                );

        verify(gitHubRepositoryUrlParser)
                .parse(request.url());

        verify(repositoryService)
                .importRepository(coordinates);
    }

    @Test
    void shouldReturnBadRequestForBlankUrl() throws Exception {

        ImportRepositoryRequest request =
                new ImportRepositoryRequest("");

        mockMvc.perform(
                        post("/api/repositories/import")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(
                                        objectMapper.writeValueAsString(request)
                                )
                )
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("must not be blank"))
                .andExpect(jsonPath("$.path").value("/api/repositories/import"));

        verifyNoInteractions(repositoryService);
    }

    @Test
    void shouldReturnBadRequestForInvalidGitHubUrl() throws Exception {

        ImportRepositoryRequest request =
                new ImportRepositoryRequest("https://example.com/repository");

        when(gitHubRepositoryUrlParser.parse(request.url()))
                .thenThrow(new InvalidGitHubUrlException(
                        "Invalid GitHub repository URL."
                ));

        mockMvc.perform(
                        post("/api/repositories/import")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(
                                        objectMapper.writeValueAsString(request)
                                )
                )
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(
                        jsonPath("$.message")
                                .value("Invalid GitHub repository URL.")
                );
    }

    @Test
    void shouldReturnNotFoundWhenGitHubRepositoryDoesNotExist()
            throws Exception {

        ImportRepositoryRequest request = createRequest();
        GitHubRepositoryCoordinates coordinates = createCoordinates();

        when(gitHubRepositoryUrlParser.parse(request.url()))
                .thenReturn(coordinates);
        when(repositoryService.importRepository(coordinates))
                .thenThrow(new RepositoryNotFoundException(
                        "GitHub repository 'octocat/Hello-World' was not found."
                ));

        mockMvc.perform(
                        post("/api/repositories/import")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(
                                        objectMapper.writeValueAsString(request)
                                )
                )
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(
                        jsonPath("$.message")
                                .value("GitHub repository 'octocat/Hello-World' was not found.")
                );
    }

    @Test
    void shouldReturnBadGatewayWhenGitHubApiFails() throws Exception {

        ImportRepositoryRequest request = createRequest();
        GitHubRepositoryCoordinates coordinates = createCoordinates();

        when(gitHubRepositoryUrlParser.parse(request.url()))
                .thenReturn(coordinates);
        when(repositoryService.importRepository(coordinates))
                .thenThrow(new GitHubApiException("GitHub API returned an error."));

        mockMvc.perform(
                        post("/api/repositories/import")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(
                                        objectMapper.writeValueAsString(request)
                                )
                )
                .andExpect(status().isBadGateway())
                .andExpect(jsonPath("$.status").value(502))
                .andExpect(
                        jsonPath("$.message")
                                .value("GitHub API returned an error.")
                );
    }

    @Test
    void shouldReturnNotFoundWhenRepositoryDetailsDoNotExist()
            throws Exception {

        UUID repositoryId = UUID.randomUUID();

        when(repositoryDetailsService.getRepository(repositoryId))
                .thenThrow(new RepositoryNotFoundException(
                        "Repository not found: " + repositoryId
                ));

        mockMvc.perform(get("/api/repositories/{id}", repositoryId))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void shouldReturnRepositoryDetailsWithSnapshotAnalysis() throws Exception {

        UUID repositoryId = UUID.randomUUID();

        RepositorySnapshotAnalysisResponse snapshotAnalysis =
                new RepositorySnapshotAnalysisResponse(

                        null,

                        true,
                        true,
                        true,
                        true,

                        Set.of("MAVEN"),
                        Set.of("JAVA"),

                        100,
                        20,
                        70,
                        10,
                        20,

                        "LAYERED",

                        85,
                        "GOOD",

                        "{\"primaryArchitecture\":\"LAYERED\"}",
                        "{\"score\":85}"
                );

        RepositoryDetailsResponse response =
                new RepositoryDetailsResponse(

                        repositoryId,

                        12345L,
                        "octocat",
                        "Hello-World",
                        "octocat/Hello-World",
                        "Sample repository",
                        "https://github.com/octocat/Hello-World",
                        "main",
                        "public",
                        100,
                        25,
                        "Java",

                        null,

                        snapshotAnalysis
                );

        when(repositoryDetailsService.getRepository(repositoryId))
                .thenReturn(response);

        mockMvc.perform(
                        get("/api/repositories/{id}", repositoryId)
                )
                .andExpect(status().isOk())
                .andExpect(
                        jsonPath("$.id")
                                .value(repositoryId.toString())
                )
                .andExpect(
                        jsonPath("$.owner")
                                .value("octocat")
                )
                .andExpect(
                        jsonPath("$.name")
                                .value("Hello-World")
                )
                .andExpect(
                        jsonPath("$.snapshotAnalysis")
                                .exists()
                )
                .andExpect(
                        jsonPath("$.snapshotAnalysis.readmePresent")
                                .value(true)
                )
                .andExpect(
                        jsonPath("$.snapshotAnalysis.dockerPresent")
                                .value(true)
                )
                .andExpect(
                        jsonPath("$.snapshotAnalysis.totalFiles")
                                .value(100)
                )
                .andExpect(
                        jsonPath(
                                "$.snapshotAnalysis.primaryArchitecture"
                        )
                                .value("LAYERED")
                )
                .andExpect(
                        jsonPath("$.snapshotAnalysis.healthScore")
                                .value(85)
                )
                .andExpect(
                        jsonPath("$.snapshotAnalysis.healthGrade")
                                .value("GOOD")
                );
    }

    private ImportRepositoryRequest createRequest() {
        return new ImportRepositoryRequest(
                "https://github.com/octocat/Hello-World"
        );
    }

    private GitHubRepositoryCoordinates createCoordinates() {
        return new GitHubRepositoryCoordinates(
                "octocat",
                "Hello-World"
        );
    }

    private GitRepository createRepository() {

        GitRepository repository = new GitRepository();

        repository.setId(UUID.randomUUID());
        repository.setGithubRepositoryId(12345L);
        repository.setOwner("octocat");
        repository.setName("Hello-World");
        repository.setFullName("octocat/Hello-World");
        repository.setHtmlUrl(
                "https://github.com/octocat/Hello-World"
        );
        repository.setDescription("Sample repository");
        repository.setPrimaryLanguage("Java");
        repository.setStars(100);
        repository.setForks(25);

        return repository;
    }
}
