package com.example.footballhub.dto;

import lombok.Data;

import java.time.OffsetDateTime;

// チームの評価（team_ratings テーブルの1行）
@Data
public class TeamRating {
    private long userId;
    private long teamId;
    private int score;
    private String comment;
    private OffsetDateTime updatedAt;
}
