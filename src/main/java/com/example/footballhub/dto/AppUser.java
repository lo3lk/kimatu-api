package com.example.footballhub.dto;

import lombok.Data;

import java.time.OffsetDateTime;

// ユーザー（users テーブル）の1行
@Data
public class AppUser {
    private long userId;
    private String username;
    private String passwordHash;
    private OffsetDateTime createdAt;
}
