-- 評価テーブル（1ユーザーにつき1選手・1チーム1件。再評価は上書き）
-- player_id / team_id は API-Football の ID（api_id）を入れる
-- players・teams には外部キーを付けない（同期で行を入れ直すと評価が消えるため）
CREATE TABLE IF NOT EXISTS player_ratings (
    user_id BIGINT NOT NULL REFERENCES users (user_id) ON DELETE CASCADE,
    player_id BIGINT NOT NULL,
    shooting SMALLINT NOT NULL CHECK (shooting BETWEEN 1 AND 10),
    passing SMALLINT NOT NULL CHECK (passing BETWEEN 1 AND 10),
    dribbling SMALLINT NOT NULL CHECK (dribbling BETWEEN 1 AND 10),
    defending SMALLINT NOT NULL CHECK (defending BETWEEN 1 AND 10),
    physical SMALLINT NOT NULL CHECK (physical BETWEEN 1 AND 10),
    speed SMALLINT NOT NULL CHECK (speed BETWEEN 1 AND 10),
    comment VARCHAR(200),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, player_id)
);

CREATE TABLE IF NOT EXISTS team_ratings (
    user_id BIGINT NOT NULL REFERENCES users (user_id) ON DELETE CASCADE,
    team_id BIGINT NOT NULL,
    score SMALLINT NOT NULL CHECK (score BETWEEN 1 AND 10),
    comment VARCHAR(200),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, team_id)
);
