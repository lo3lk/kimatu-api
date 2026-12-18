package com.example.footballhub.service;

import com.example.footballhub.dto.Player;
import com.example.footballhub.repository.PlayerRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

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

    public List<Player> findAllBySeason(int season) {
        validateSeason(season);
        return playerRepository.findAllBySeason(season);
    }

    public Player findByApiId(long apiId) {
        Player player = playerRepository.findByApiId(apiId);
        if (player == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "選手が見つかりません");
        }
        return player;
    }

    public List<Player> findByFilters(int season, Integer teamId, String keyword,
                                      String position, String nationality) {
        validateSeason(season);
        if (teamId != null) {
            validateTeamId(teamId);
        }
        return playerRepository.findByFilters(season, teamId, normalize(keyword),
                normalize(position), normalize(nationality));
    }

    public List<Player> synchronizeTeam(int teamId, int season, int profileSeason) {
        validateTeamId(teamId);
        validateSeason(season);
        validateSeason(profileSeason);

        List<Player> currentSquad = playerApiService.getCurrentTeamSquad(teamId);
        if (currentSquad.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "チームの選手情報が見つかりません");
        }

        Map<Long, Player> historicalProfiles = new HashMap<>();
        for (Player profile : playerApiService.getTeamPlayersForSeason(teamId, profileSeason)) {
            historicalProfiles.put(profile.getApiId(), profile);
        }

        for (Player player : currentSquad) {
            Player profile = historicalProfiles.get(player.getApiId());
            if (profile != null) {
                player.setNationality(profile.getNationality());
                player.setHeight(profile.getHeight());
                player.setWeight(profile.getWeight());
                if (player.getPhoto() == null) {
                    player.setPhoto(profile.getPhoto());
                }
            }
        }

        playerRepository.replaceTeamPlayers(teamId, season, profileSeason, currentSquad);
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

    private String normalize(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
