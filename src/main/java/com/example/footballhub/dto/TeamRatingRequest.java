package com.example.footballhub.dto;

// チームの評価の入力（JSON: {"score":7,"comment":"..."}）
public record TeamRatingRequest(int score, String comment) {
}
