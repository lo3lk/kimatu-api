package com.example.footballhub.controller;

import com.example.footballhub.dto.Team;
import com.example.footballhub.service.TeamApiService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/teams")
public class TeamController {
    private final TeamApiService teamApiService;

    public TeamController(TeamApiService teamApiService) {
        this.teamApiService = teamApiService;
    }

    @GetMapping("/external")
    public ResponseEntity<List<Team>> findTeams(
            @RequestParam int league,
            @RequestParam int season) {
        List<Team> teams = teamApiService.findByLeagueAndSeason(league, season);
        return ResponseEntity.ok(teams);
    }
}
