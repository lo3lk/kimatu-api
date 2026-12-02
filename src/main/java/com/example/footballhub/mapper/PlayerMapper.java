package com.example.footballhub.mapper;

import com.example.footballhub.dto.Player;
import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface PlayerMapper {

    @Select("SELECT api_id, name, age, shirt_number AS number, position, photo, team_id, team_name, team_logo " +
            "FROM players WHERE team_id = #{teamId} ORDER BY name")
    List<Player> findByTeamId(@Param("teamId") long teamId);

    @Delete("DELETE FROM players WHERE team_id = #{teamId}")
    int deleteByTeamId(@Param("teamId") long teamId);

    @Insert("INSERT INTO players (api_id, name, age, shirt_number, position, photo, team_id, team_name, team_logo) " +
            "VALUES (#{apiId}, #{name}, #{age}, #{number}, #{position}, #{photo}, #{teamId}, #{teamName}, #{teamLogo}) " +
            "ON CONFLICT (api_id) DO UPDATE SET name = EXCLUDED.name, age = EXCLUDED.age, " +
            "shirt_number = EXCLUDED.shirt_number, position = EXCLUDED.position, photo = EXCLUDED.photo, " +
            "team_id = EXCLUDED.team_id, team_name = EXCLUDED.team_name, team_logo = EXCLUDED.team_logo, " +
            "updated_at = CURRENT_TIMESTAMP")
    int insertOrUpdate(Player player);
}
