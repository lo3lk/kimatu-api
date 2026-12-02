CREATE TABLE IF NOT EXISTS teams (
    api_id BIGINT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(10),
    country VARCHAR(100),
    founded INTEGER,
    national BOOLEAN,
    logo TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS league_teams (
    team_id BIGINT NOT NULL REFERENCES teams (api_id) ON DELETE CASCADE,
    league_id INTEGER NOT NULL,
    season INTEGER NOT NULL,
    PRIMARY KEY (team_id, league_id, season)
);

CREATE INDEX IF NOT EXISTS idx_league_teams_league_season
    ON league_teams (league_id, season);
