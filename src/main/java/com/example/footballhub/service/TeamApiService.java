package com.example.footballhub.service;

import com.example.footballhub.dto.ApiFootballTeamsResponse;
import com.example.footballhub.dto.Team;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class TeamApiService {
    private final RestClient restClient;

    public TeamApiService(RestClient apiFootballRestClient) {
        this.restClient = apiFootballRestClient;
    }

    public List<Team> findByLeagueAndSeason(int leagueId, int season) {
        if (leagueId <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "leagueは1以上で指定してください");
        }
        if (season < 2000 || season > 9999) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "seasonは4桁の西暦で指定してください");
        }

        try {
            ApiFootballTeamsResponse response = restClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/teams")
                            .queryParam("league", leagueId)
                            .queryParam("season", season)
                            .build())
                    .retrieve()
                    .body(ApiFootballTeamsResponse.class);

            if (response == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY, "API-Footballから空の応答が返されました");
            }
            if (hasApiErrors(response.getErrors())) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "API-Footballからエラーが返されました: " + response.getErrors());
            }

            List<Team> teams = new ArrayList<>();
            if (response.getResponse() == null) {
                return teams;
            }

            for (ApiFootballTeamsResponse.Entry entry : response.getResponse()) {
                if (entry.getTeam() != null) {
                    Team team = entry.getTeam();
                    if (entry.getVenue() != null) {
                        team.setVenueName(entry.getVenue().getName());
                    }
                    teams.add(team);
                }
            }
            return teams;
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
