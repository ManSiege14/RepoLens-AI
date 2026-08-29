CREATE TABLE repository_snapshot_analysis (
    id UUID PRIMARY KEY,

    repository_id UUID NOT NULL UNIQUE,

    analyzed_at TIMESTAMPTZ NOT NULL,

    readme_present BOOLEAN NOT NULL,
    docker_present BOOLEAN NOT NULL,
    github_actions_present BOOLEAN NOT NULL,
    license_present BOOLEAN NOT NULL,

    total_files INTEGER NOT NULL,
    total_directories INTEGER NOT NULL,
    source_files INTEGER NOT NULL,
    documentation_files INTEGER NOT NULL,
    configuration_files INTEGER NOT NULL,

    primary_architecture VARCHAR(255),

    health_score INTEGER NOT NULL,
    health_grade VARCHAR(255),

    architecture_data JSONB,
    health_data JSONB,

    CONSTRAINT fk_repository_snapshot_analysis_repository
        FOREIGN KEY (repository_id)
        REFERENCES repositories(id)
        ON DELETE CASCADE
);

CREATE TABLE repository_snapshot_analysis_build_tools (
    analysis_id UUID NOT NULL,
    build_tool VARCHAR(255) NOT NULL,

    PRIMARY KEY (analysis_id, build_tool),

    CONSTRAINT fk_snapshot_analysis_build_tools
        FOREIGN KEY (analysis_id)
        REFERENCES repository_snapshot_analysis(id)
        ON DELETE CASCADE
);

CREATE TABLE repository_snapshot_analysis_languages (
    analysis_id UUID NOT NULL,
    language VARCHAR(255) NOT NULL,

    PRIMARY KEY (analysis_id, language),

    CONSTRAINT fk_snapshot_analysis_languages
        FOREIGN KEY (analysis_id)
        REFERENCES repository_snapshot_analysis(id)
        ON DELETE CASCADE
);