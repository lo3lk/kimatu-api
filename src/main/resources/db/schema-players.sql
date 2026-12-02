CREATE TABLE IF NOT EXISTS players (
    api_id BIGINT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    age INTEGER,
    shirt_number INTEGER,
    position VARCHAR(30),
    photo TEXT,
    team_id BIGINT NOT NULL,
    team_name VARCHAR(100) NOT NULL,
    team_logo TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_players_team_id ON players (team_id);
