package com.example.footballhub.dto;

// 登録・ログインのリクエスト（JSON: {"username": "...", "password": "..."}）
public record AuthRequest(String username, String password) {
}
