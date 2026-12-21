package com.example.footballhub.dto;

import lombok.Data;

// 選手の評価の集計（件数と項目ごとの平均点。評価が無い場合の平均は null）
@Data
public class PlayerRatingSummary {
    private long count;
    private Double shooting;
    private Double passing;
    private Double dribbling;
    private Double defending;
    private Double physical;
    private Double speed;
}
