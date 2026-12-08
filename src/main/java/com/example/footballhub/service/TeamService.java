package com.example.footballhub.service;

import com.example.footballhub.dto.Team;
import com.example.footballhub.repository.TeamRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class TeamService {
    private static final int PREMIER_LEAGUE_ID = 39;
    private static final int CURRENT_SEASON = 2026;
    private static final int PREVIOUS_SAVED_SEASON = 2024;

    private final TeamRepository teamRepository;
    private final TeamApiService teamApiService;

    public TeamService(TeamRepository teamRepository, TeamApiService teamApiService) {
        this.teamRepository = teamRepository;
        this.teamApiService = teamApiService;
    }

    public List<Team> findByLeagueAndSeason(int leagueId, int season) {
        validateLeagueAndSeason(leagueId, season);
        if (isCurrentPremierLeagueSeason(leagueId, season)) {
            return currentPremierLeagueTeams();
        }
        return teamRepository.findByLeagueAndSeason(leagueId, season);
    }

    public List<Team> synchronizeLeague(int leagueId, int season) {
        validateLeagueAndSeason(leagueId, season);
        List<Team> teams = isCurrentPremierLeagueSeason(leagueId, season)
                ? currentPremierLeagueTeams()
                : teamApiService.findByLeagueAndSeason(leagueId, season);
        if (teams.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY, "チーム一覧が空のためデータベースを更新しませんでした");
        }

        teamRepository.replaceLeagueTeams(leagueId, season, teams);
        return teamRepository.findByLeagueAndSeason(leagueId, season);
    }

    private boolean isCurrentPremierLeagueSeason(int leagueId, int season) {
        return leagueId == PREMIER_LEAGUE_ID && season == CURRENT_SEASON;
    }

    private List<Team> currentPremierLeagueTeams() {
        Map<Long, Team> saved2024Teams = teamRepository
                .findByLeagueAndSeason(PREMIER_LEAGUE_ID, PREVIOUS_SAVED_SEASON)
                .stream()
                .collect(Collectors.toMap(Team::getId, Function.identity()));

        return List.of(
                currentTeam(35, "AFC Bournemouth", "BOU", "Vitality Stadium", saved2024Teams),
                currentTeam(42, "Arsenal", "ARS", "Emirates Stadium", saved2024Teams),
                currentTeam(66, "Aston Villa", "AVL", "Villa Park", saved2024Teams),
                currentTeam(55, "Brentford", "BRE", "Gtech Community Stadium", saved2024Teams),
                currentTeam(51, "Brighton & Hove Albion", "BHA", "American Express Stadium", saved2024Teams),
                currentTeam(49, "Chelsea", "CHE", "Stamford Bridge", saved2024Teams),
                currentTeam(1346, "Coventry City", "COV", "Coventry Building Society Arena", saved2024Teams),
                currentTeam(52, "Crystal Palace", "CRY", "Selhurst Park", saved2024Teams),
                currentTeam(45, "Everton", "EVE", "Hill Dickinson Stadium", saved2024Teams),
                currentTeam(36, "Fulham", "FUL", "Craven Cottage", saved2024Teams),
                currentTeam(64, "Hull City", "HUL", "MKM Stadium", saved2024Teams),
                currentTeam(57, "Ipswich Town", "IPS", "Portman Road", saved2024Teams),
                currentTeam(63, "Leeds United", "LEE", "Elland Road", saved2024Teams),
                currentTeam(40, "Liverpool", "LIV", "Anfield", saved2024Teams),
                currentTeam(50, "Manchester City", "MCI", "Etihad Stadium", saved2024Teams),
                currentTeam(33, "Manchester United", "MUN", "Old Trafford", saved2024Teams),
                currentTeam(34, "Newcastle United", "NEW", "St. James' Park", saved2024Teams),
                currentTeam(65, "Nottingham Forest", "NFO", "The City Ground", saved2024Teams),
                currentTeam(746, "Sunderland", "SUN", "Stadium of Light", saved2024Teams),
                currentTeam(47, "Tottenham Hotspur", "TOT", "Tottenham Hotspur Stadium", saved2024Teams)
        );
    }

    private Team currentTeam(long id, String name, String code, String venueName,
                             Map<Long, Team> saved2024Teams) {
        Team team = saved2024Teams.get(id);
        if (team == null) {
            team = new Team();
            team.setId(id);
            team.setCountry("England");
            team.setNational(false);
            team.setLogo("https://media.api-sports.io/football/teams/" + id + ".png");
        }
        team.setName(name);
        team.setCode(code);
        team.setVenueName(venueName);
        return team;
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
