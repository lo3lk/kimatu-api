package com.example.footballhub.dto;

import lombok.Data;

// チームの評価の集計（件数と平均点。評価が無い場合の平均は null）
@Data
public class TeamRatingSummary {
    private long count;
    private Double score;
}
