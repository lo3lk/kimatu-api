package com.example.footballhub.service;

import com.example.footballhub.dto.Team;
import com.example.footballhub.repository.TeamRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class TeamService {
    private final TeamRepository teamRepository;
    private final TeamApiService teamApiService;

    public TeamService(TeamRepository teamRepository, TeamApiService teamApiService) {
        this.teamRepository = teamRepository;
        this.teamApiService = teamApiService;
    }

    public List<Team> findByLeagueAndSeason(int leagueId, int season) {
        validateLeagueAndSeason(leagueId, season);
        return teamRepository.findByLeagueAndSeason(leagueId, season);
    }

    public List<Team> synchronizeLeague(int leagueId, int season) {
        validateLeagueAndSeason(leagueId, season);
        List<Team> teams = teamApiService.findByLeagueAndSeason(leagueId, season);
        if (teams.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY, "チーム一覧が空のためデータベースを更新しませんでした");
        }

        teamRepository.replaceLeagueTeams(leagueId, season, teams);
        return teamRepository.findByLeagueAndSeason(leagueId, season);
    }

    private void validateLeagueAndSeason(int leagueId, int season) {
        if (leagueId <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "leagueは1以上で指定してください");
        }
        if (season < 2000 || season > 9999) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "seasonは4桁の西暦で指定してください");
        }
    }
}
