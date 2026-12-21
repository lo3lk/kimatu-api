package com.example.footballhub.dto;

import lombok.Data;

import java.time.OffsetDateTime;

// 選手の評価（player_ratings テーブルの1行）
@Data
public class PlayerRating {
    private long userId;
    private long playerId;
    private int shooting;
    private int passing;
    private int dribbling;
    private int defending;
    private int physical;
    private int speed;
    private String comment;
    private OffsetDateTime updatedAt;
}
