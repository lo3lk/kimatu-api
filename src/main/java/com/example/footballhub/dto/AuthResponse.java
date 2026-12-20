package com.example.footballhub.dto;

// 登録・ログイン成功時のレスポンス（パスワードは含めない）
public record AuthResponse(String token, String username) {
}
