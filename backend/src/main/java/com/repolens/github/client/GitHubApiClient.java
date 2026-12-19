package com.repolens.github.client;

import com.repolens.github.client.dto.GitHubRepositoryResponse;
import com.repolens.github.model.GitHubRepositoryCoordinates;
import com.repolens.shared.exception.RepositoryNotFoundException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
@Component
public class GitHubApiClient {
    private static final Logger log =
            LoggerFactory.getLogger(GitHubApiClient.class);
    private final RestClient restClient;

    public GitHubApiClient(
            RestClient.Builder restClientBuilder,
            GitHubClientProperties properties
    ) {

        RestClient.Builder builder = restClientBuilder
                .baseUrl(properties.baseUrl())
                .defaultHeader(
                        HttpHeaders.ACCEPT,
                        "application/vnd.github+json"
                )
                .defaultHeader(
                        "X-GitHub-Api-Version",
                        "2022-11-28"
                );

        if (properties.token() != null && !properties.token().isBlank()) {
            builder.defaultHeader(
                    HttpHeaders.AUTHORIZATION,
                    "Bearer " + properties.token()
            );
        }

        this.restClient = builder.build();
    }

    public GitHubRepositoryResponse getRepository(
            GitHubRepositoryCoordinates coordinates
    ) {

        try {

            log.info(
                    "Calling GitHub API: https://api.github.com/repos/{}/{}",
                    coordinates.owner(),
                    coordinates.repository()
            );

            GitHubRepositoryResponse response = restClient.get()
                    .uri(
                            "/repos/{owner}/{repository}",
                            coordinates.owner(),
                            coordinates.repository()
                    )
                    .retrieve()
                    .body(GitHubRepositoryResponse.class);

            if (response == null) {
                throw new GitHubApiException(
                        "GitHub returned an empty repository response."
                );
            }

            log.info(
                    "GitHub repository imported: fullName={}, owner={}, name={}",
                    response.fullName(),
                    response.owner().login(),
                    response.name()
            );
            return response;

        } catch (RestClientResponseException exception) {
            var headers = exception.getResponseHeaders();
            String remaining = headers == null ? null : headers.getFirst("X-RateLimit-Remaining");
            String reset = headers == null ? null : headers.getFirst("X-RateLimit-Reset");
            String retry = headers == null ? null : headers.getFirst("Retry-After");
            log.warn("GitHub repository lookup failed: status={}, remaining={}, reset={}, retryAfter={}",
                    exception.getStatusCode().value(), remaining, reset, retry);

            if (exception.getStatusCode().value() == 401) {
                throw new GitHubApiException(
                        "GitHub rejected the backend token. Update GITHUB_TOKEN in Render and redeploy.",
                        exception
                );
            }

            if (exception.getStatusCode().value() == 429
                    || (exception.getStatusCode().value() == 403
                    && ("0".equals(remaining) || retry != null))) {
                throw new GitHubApiException(
                        "GitHub rate limit reached. Wait before retrying. Configure a valid GITHUB_TOKEN on the backend for public repository imports.",
                        exception
                );
            }

            if (exception.getStatusCode().value() == 403) {
                throw new GitHubApiException(
                        "GitHub refused access. Check the backend token permissions and any GitHub usage restrictions.",
                        exception
                );
            }

            if (exception.getStatusCode() == HttpStatus.NOT_FOUND) {
                throw new RepositoryNotFoundException(
                        "GitHub repository '%s/%s' was not found."
                                .formatted(
                                        coordinates.owner(),
                                        coordinates.repository()
                                )
                );
            }

            throw new GitHubApiException(
                    "GitHub API returned HTTP " + exception.getStatusCode().value()
                            + ". Try importing again in a moment.",
                    exception
            );

        } catch (RestClientException exception) {

            throw new GitHubApiException(
                    "Failed to communicate with GitHub.",
                    exception
            );
        }
    }
}
