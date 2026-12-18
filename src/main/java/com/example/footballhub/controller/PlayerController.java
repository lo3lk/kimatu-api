package com.example.footballhub.controller;

import com.example.footballhub.dto.Player;
import com.example.footballhub.service.PlayerApiService;
import com.example.footballhub.service.PlayerService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@RestController
@RequestMapping("/api/players")
public class PlayerController {
    private final PlayerApiService playerApiService;
    private final PlayerService playerService;

    public PlayerController(PlayerApiService playerApiService, PlayerService playerService) {
        this.playerApiService = playerApiService;
        this.playerService = playerService;
    }

    @GetMapping
    public ResponseEntity<List<Player>> findPlayers(
            @RequestParam(required = false) Integer team,
            @RequestParam(defaultValue = "2026") int season,
            @RequestParam(name = "q", required = false) String keyword,
            @RequestParam(required = false) String position,
            @RequestParam(required = false) String nationality) {
        List<Player> players = playerService.findByFilters(season, team, keyword, position, nationality);
        return ResponseEntity.ok(players);
    }

    @PostMapping("/sync")
    public ResponseEntity<List<Player>> synchronizeTeam(
            @RequestParam int team,
            @RequestParam(defaultValue = "2026") int season,
            @RequestParam(defaultValue = "2024") int profileSeason) {
        List<Player> players = playerService.synchronizeTeam(team, season, profileSeason);
        return ResponseEntity.ok(players);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Player> findPlayer(@PathVariable long id) {
        return ResponseEntity.ok(playerService.findByApiId(id));
    }

    @GetMapping("/external")
    public ResponseEntity<List<Player>> getExternalPlayers(@RequestParam int team) {
        List<Player> players = playerApiService.getCurrentTeamSquad(team);
        return ResponseEntity.ok(players);
    }
}
