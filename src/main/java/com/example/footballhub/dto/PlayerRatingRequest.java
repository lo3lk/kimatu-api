package com.example.footballhub.dto;

// 選手の評価の入力（JSON: {"shooting":8,"passing":7,...,"comment":"..."}）
public record PlayerRatingRequest(
        int shooting,
        int passing,
        int dribbling,
        int defending,
        int physical,
        int speed,
        String comment
) {
}
