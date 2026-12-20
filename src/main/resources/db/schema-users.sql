-- ユーザー（ログイン用）テーブル
-- username は 3〜20文字の英数字と _ のみ（アプリ側で検証）
-- password_hash は BCrypt で暗号化した値を保存する（平文は保存しない）
CREATE TABLE IF NOT EXISTS users (
    user_id BIGSERIAL PRIMARY KEY,
    username VARCHAR(20) NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
