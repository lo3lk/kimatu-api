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

    public List<Player> findByTeamId(int teamId) {
        validateTeamId(teamId);
        return playerRepository.findByTeamId(teamId);
    }

    public List<Player> synchronizeTeam(int teamId) {
        validateTeamId(teamId);
        List<Player> players = playerApiService.getCurrentTeamSquad(teamId);
        if (players.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "チームの選手情報が見つかりません");
        }

        playerRepository.replaceTeamPlayers(teamId, players);
        return playerRepository.findByTeamId(teamId);
    }

    private void validateTeamId(int teamId) {
        if (teamId <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "teamは1以上で指定してください");
        }
    }
}
