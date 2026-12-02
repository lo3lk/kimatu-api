package com.example.footballhub.controller;

import com.example.footballhub.dto.Team;
import com.example.footballhub.service.TeamApiService;
import com.example.footballhub.service.TeamService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/teams")
public class TeamController {
    private final TeamApiService teamApiService;
    private final TeamService teamService;

    public TeamController(TeamApiService teamApiService, TeamService teamService) {
        this.teamApiService = teamApiService;
        this.teamService = teamService;
    }

    @GetMapping
    public ResponseEntity<List<Team>> findSavedTeams(
            @RequestParam int league,
            @RequestParam int season) {
        return ResponseEntity.ok(teamService.findByLeagueAndSeason(league, season));
    }

    @GetMapping("/external")
    public ResponseEntity<List<Team>> findTeams(
            @RequestParam int league,
            @RequestParam int season) {
        List<Team> teams = teamApiService.findByLeagueAndSeason(league, season);
        return ResponseEntity.ok(teams);
    }

    @PostMapping("/sync")
    public ResponseEntity<List<Team>> synchronizeTeams(
            @RequestParam int league,
            @RequestParam int season) {
        return ResponseEntity.ok(teamService.synchronizeLeague(league, season));
    }
}
