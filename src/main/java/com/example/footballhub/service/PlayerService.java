package com.example.footballhub.service;

import com.example.footballhub.dto.Player;
import com.example.footballhub.repository.PlayerRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;

@Service
public class PlayerService {
    private final PlayerRepository playerRepository;
    private final PlayerApiService playerApiService;

    public PlayerService(PlayerRepository playerRepository, PlayerApiService playerApiService) {
        this.playerRepository = playerRepository;
        this.playerApiService = playerApiService;
    }

    public List<Player> findByTeamIdAndSeason(int teamId, int season) {
        validateTeamId(teamId);
        validateSeason(season);
        return playerRepository.findByTeamIdAndSeason(teamId, season);
    }

    public List<Player> synchronizeTeam(int teamId, int season) {
        validateTeamId(teamId);
        validateSeason(season);
        List<Player> players = playerApiService.getTeamPlayersForSeason(teamId, season);
        if (players.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "チームの選手情報が見つかりません");
        }

        playerRepository.replaceTeamPlayers(teamId, season, players);
        return playerRepository.findByTeamIdAndSeason(teamId, season);
    }

    private void validateTeamId(int teamId) {
        if (teamId <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "teamは1以上で指定してください");
        }
    }

    private void validateSeason(int season) {
        if (season < 2000 || season > 9999) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "seasonは4桁の西暦で指定してください");
        }
    }
}
