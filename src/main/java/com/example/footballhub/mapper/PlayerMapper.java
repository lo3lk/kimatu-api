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

    @Select("SELECT api_id, name, age, nationality, height, weight, shirt_number AS number, position, photo, " +
            "team_id, team_name, team_logo, season, profile_season FROM players " +
            "WHERE team_id = #{teamId} AND season = #{season} ORDER BY name")
    List<Player> findByTeamIdAndSeason(@Param("teamId") long teamId, @Param("season") int season);

    @Select("SELECT api_id, name, age, nationality, height, weight, shirt_number AS number, position, photo, " +
            "team_id, team_name, team_logo, season, profile_season FROM players " +
            "WHERE season = #{season} ORDER BY team_name, name")
    List<Player> findAllBySeason(@Param("season") int season);

    @Delete("DELETE FROM players WHERE team_id = #{teamId} AND season = #{season}")
    int deleteByTeamIdAndSeason(@Param("teamId") long teamId, @Param("season") int season);

    @Insert("INSERT INTO players (api_id, name, age, nationality, height, weight, shirt_number, position, photo, " +
            "team_id, team_name, team_logo, season, profile_season) " +
            "VALUES (#{apiId}, #{name}, #{age}, #{nationality}, #{height}, #{weight}, #{number}, #{position}, " +
            "#{photo}, #{teamId}, #{teamName}, #{teamLogo}, #{season}, #{profileSeason}) " +
            "ON CONFLICT (api_id) DO UPDATE SET name = EXCLUDED.name, age = EXCLUDED.age, " +
            "nationality = EXCLUDED.nationality, height = EXCLUDED.height, weight = EXCLUDED.weight, " +
            "shirt_number = EXCLUDED.shirt_number, position = EXCLUDED.position, photo = EXCLUDED.photo, " +
            "team_id = EXCLUDED.team_id, team_name = EXCLUDED.team_name, team_logo = EXCLUDED.team_logo, " +
            "season = EXCLUDED.season, profile_season = EXCLUDED.profile_season, " +
            "updated_at = CURRENT_TIMESTAMP")
    int insertOrUpdate(Player player);
}
