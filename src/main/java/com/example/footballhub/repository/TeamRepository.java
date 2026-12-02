package com.example.footballhub.repository;

import com.example.footballhub.dto.Team;
import com.example.footballhub.mapper.TeamMapper;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Repository
public class TeamRepository {
    private final TeamMapper teamMapper;

    public TeamRepository(TeamMapper teamMapper) {
        this.teamMapper = teamMapper;
    }

    public List<Team> findByLeagueAndSeason(int leagueId, int season) {
        return teamMapper.findByLeagueAndSeason(leagueId, season);
    }

    @Transactional
    public void replaceLeagueTeams(int leagueId, int season, List<Team> teams) {
        teamMapper.deleteLeagueTeams(leagueId, season);
        for (Team team : teams) {
            teamMapper.upsertTeam(team);
            teamMapper.insertLeagueTeam(team.getId(), leagueId, season);
        }
    }
}
