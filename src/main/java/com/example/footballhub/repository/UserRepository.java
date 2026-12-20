package com.example.footballhub.repository;

import com.example.footballhub.dto.AppUser;
import com.example.footballhub.mapper.UserMapper;
import org.springframework.stereotype.Repository;

@Repository
public class UserRepository {
    private final UserMapper userMapper;

    public UserRepository(UserMapper userMapper) {
        this.userMapper = userMapper;
    }

    public AppUser findByUsername(String username) {
        return userMapper.findByUsername(username);
    }

    public void insert(String username, String passwordHash) {
        userMapper.insertUser(username, passwordHash);
    }
}
