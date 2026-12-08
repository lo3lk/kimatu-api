package com.example.footballhub.service;

import com.example.footballhub.dto.ApiFootballSquadResponse;
import com.example.footballhub.dto.ApiFootballPlayersResponse;
import com.example.footballhub.dto.Player;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class PlayerApiService {
    private static final int MAX_PROFILE_PAGES = 3;

    private final RestClient restClient;

    public PlayerApiService(RestClient apiFootballRestClient) {
        this.restClient = apiFootballRestClient;
    }

    public List<Player> getCurrentTeamSquad(int teamId) {
        if (teamId <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "teamは1以上で指定してください");
        }

        try {
            ApiFootballSquadResponse response = restClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/players/squads")
                            .queryParam("team", teamId)
                            .build())
                    .retrieve()
                    .body(ApiFootballSquadResponse.class);

            if (response == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY, "API-Footballから空の応答が返されました");
            }

            if (hasApiErrors(response.getErrors())) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY, "API-Footballからエラーが返されました");
            }

            List<Player> players = new ArrayList<>();
            if (response.getResponse() == null || response.getResponse().isEmpty()) {
                return players;
            }

            ApiFootballSquadResponse.Squad squad = response.getResponse().get(0);
            if (squad.getPlayers() == null) {
                return players;
            }

            for (ApiFootballSquadResponse.SquadPlayer squadPlayer : squad.getPlayers()) {
                Player player = new Player();
                player.setApiId(squadPlayer.getId());
                player.setName(squadPlayer.getName());
                player.setAge(squadPlayer.getAge());
                player.setNumber(squadPlayer.getNumber());
                player.setPosition(squadPlayer.getPosition());
                player.setPhoto(squadPlayer.getPhoto());

                if (squad.getTeam() != null) {
                    player.setTeamId(squad.getTeam().getId());
                    player.setTeamName(squad.getTeam().getName());
                    player.setTeamLogo(squad.getTeam().getLogo());
                }

                players.add(player);
            }

            return players;
        } catch (RestClientException exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY, "API-Footballへのリクエストに失敗しました", exception);
        }
    }

    public List<Player> getTeamPlayersForSeason(int teamId, int season) {
        if (teamId <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "teamは1以上で指定してください");
        }
        if (season < 2000 || season > 9999) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "seasonは4桁の西暦で指定してください");
        }

        List<Player> players = new ArrayList<>();
        Set<Long> playerIds = new HashSet<>();
        int page = 1;
        int totalPages;

        do {
            ApiFootballPlayersResponse response;
            int currentPage = page;
            try {
                response = restClient.get()
                        .uri(uriBuilder -> uriBuilder
                                .path("/players")
                                .queryParam("team", teamId)
                                .queryParam("season", season)
                                .queryParam("page", currentPage)
                                .build())
                        .retrieve()
                        .body(ApiFootballPlayersResponse.class);
            } catch (RestClientException exception) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY, "API-Footballへのリクエストに失敗しました", exception);
            }

            if (response == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY, "API-Footballから空の応答が返されました");
            }
            if (hasApiErrors(response.getErrors())) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY, "API-Footballからエラーが返されました: " + response.getErrors());
            }

            if (response.getResponse() != null) {
                for (ApiFootballPlayersResponse.Entry entry : response.getResponse()) {
                    ApiFootballPlayersResponse.Profile profile = entry.getPlayer();
                    if (profile == null || !playerIds.add(profile.getId())) {
                        continue;
                    }

                    ApiFootballPlayersResponse.Statistics statistics = findTeamStatistics(entry, teamId);
                    if (statistics == null || statistics.getTeam() == null) {
                        continue;
                    }

                    Player player = new Player();
                    player.setApiId(profile.getId());
                    player.setName(profile.getName());
                    player.setAge(profile.getAge());
                    player.setNationality(profile.getNationality());
                    player.setHeight(profile.getHeight());
                    player.setWeight(profile.getWeight());
                    player.setPhoto(profile.getPhoto());
                    player.setTeamId(statistics.getTeam().getId());
                    player.setTeamName(statistics.getTeam().getName());
                    player.setTeamLogo(statistics.getTeam().getLogo());
                    if (statistics.getGames() != null) {
                        player.setNumber(statistics.getGames().getNumber());
                        player.setPosition(statistics.getGames().getPosition());
                    }
                    players.add(player);
                }
            }

            totalPages = response.getPaging() == null
                    ? page
                    : Math.min(response.getPaging().getTotal(), MAX_PROFILE_PAGES);
            page++;
        } while (page <= totalPages);

        return players;
    }

    private ApiFootballPlayersResponse.Statistics findTeamStatistics(
            ApiFootballPlayersResponse.Entry entry, int teamId) {
        if (entry.getStatistics() == null) {
            return null;
        }
        return entry.getStatistics().stream()
                .filter(statistics -> statistics.getTeam() != null && statistics.getTeam().getId() == teamId)
                .findFirst()
                .orElse(null);
    }

    private boolean hasApiErrors(Object errors) {
        if (errors instanceof Map<?, ?> errorMap) {
            return !errorMap.isEmpty();
        }
        if (errors instanceof List<?> errorList) {
            return !errorList.isEmpty();
        }
        return errors != null && !errors.toString().isBlank();
    }
}
