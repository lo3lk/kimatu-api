package com.example.footballhub.service;

import com.example.footballhub.dto.ApiFootballSquadResponse;
import com.example.footballhub.dto.Player;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class PlayerApiService {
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
