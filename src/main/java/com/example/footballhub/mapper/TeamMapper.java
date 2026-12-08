package com.example.footballhub.mapper;

import com.example.footballhub.dto.Team;
import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface TeamMapper {

    @Select("SELECT t.api_id AS id, t.name, t.code, t.country, t.founded, t.national, t.logo, t.venue_name " +
            "FROM teams t JOIN league_teams lt ON lt.team_id = t.api_id " +
            "WHERE lt.league_id = #{leagueId} AND lt.season = #{season} ORDER BY t.name")
    List<Team> findByLeagueAndSeason(@Param("leagueId") int leagueId, @Param("season") int season);

    @Delete("DELETE FROM league_teams WHERE league_id = #{leagueId} AND season = #{season}")
    int deleteLeagueTeams(@Param("leagueId") int leagueId, @Param("season") int season);

    @Insert("INSERT INTO teams (api_id, name, code, country, founded, national, logo, venue_name) " +
            "VALUES (#{id}, #{name}, #{code}, #{country}, #{founded}, #{national}, #{logo}, #{venueName}) " +
            "ON CONFLICT (api_id) DO UPDATE SET name = EXCLUDED.name, code = EXCLUDED.code, " +
            "country = EXCLUDED.country, founded = EXCLUDED.founded, national = EXCLUDED.national, " +
            "logo = EXCLUDED.logo, venue_name = EXCLUDED.venue_name, updated_at = CURRENT_TIMESTAMP")
    int upsertTeam(Team team);

    @Insert("INSERT INTO league_teams (team_id, league_id, season) VALUES (#{teamId}, #{leagueId}, #{season}) " +
            "ON CONFLICT (team_id, league_id, season) DO NOTHING")
    int insertLeagueTeam(@Param("teamId") long teamId,
                         @Param("leagueId") int leagueId,
                         @Param("season") int season);
}
