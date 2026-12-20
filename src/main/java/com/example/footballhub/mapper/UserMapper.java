package com.example.footballhub.mapper;

import com.example.footballhub.dto.AppUser;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface UserMapper {

    @Select("SELECT user_id, username, password_hash, created_at FROM users " +
            "WHERE username = #{username}")
    AppUser findByUsername(@Param("username") String username);

    @Insert("INSERT INTO users (username, password_hash) VALUES (#{username}, #{passwordHash})")
    void insertUser(@Param("username") String username,
                    @Param("passwordHash") String passwordHash);
}
