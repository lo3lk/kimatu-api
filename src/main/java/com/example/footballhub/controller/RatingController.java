package com.example.footballhub.controller;

import com.example.footballhub.dto.PlayerRating;
import com.example.footballhub.dto.PlayerRatingRequest;
import com.example.footballhub.dto.PlayerRatingSummary;
import com.example.footballhub.dto.TeamRating;
import com.example.footballhub.dto.TeamRatingRequest;
import com.example.footballhub.dto.TeamRatingSummary;
import com.example.footballhub.service.RatingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;

@RestController
@RequestMapping("/api/ratings")
public class RatingController {
    private final RatingService ratingService;

    public RatingController(RatingService ratingService) {
        this.ratingService = ratingService;
    }

    // 選手の評価を保存（ログイン必須）
    @PutMapping("/players/{playerId}")
    public ResponseEntity<PlayerRating> savePlayerRating(@PathVariable long playerId,
                                                         @RequestBody PlayerRatingRequest request,
                                                         Principal principal) {
        return ResponseEntity.ok(ratingService.savePlayerRating(principal.getName(), playerId, request));
    }

    // 自分が付けた選手の評価（ログイン必須）
    @GetMapping("/players/{playerId}/me")
    public ResponseEntity<PlayerRating> findMyPlayerRating(@PathVariable long playerId,
                                                           Principal principal) {
        return ResponseEntity.ok(ratingService.findMyPlayerRating(principal.getName(), playerId));
    }

    // 選手の評価の集計（誰でも見られる）
    @GetMapping("/players/{playerId}/summary")
    public ResponseEntity<PlayerRatingSummary> findPlayerSummary(@PathVariable long playerId) {
        return ResponseEntity.ok(ratingService.findPlayerSummary(playerId));
    }

    // チームの評価を保存（ログイン必須）
    @PutMapping("/teams/{teamId}")
    public ResponseEntity<TeamRating> saveTeamRating(@PathVariable long teamId,
                                                     @RequestBody TeamRatingRequest request,
                                                     Principal principal) {
        return ResponseEntity.ok(ratingService.saveTeamRating(principal.getName(), teamId, request));
    }

    // 自分が付けたチームの評価（ログイン必須）
    @GetMapping("/teams/{teamId}/me")
    public ResponseEntity<TeamRating> findMyTeamRating(@PathVariable long teamId,
                                                       Principal principal) {
        return ResponseEntity.ok(ratingService.findMyTeamRating(principal.getName(), teamId));
    }

    // チームの評価の集計（誰でも見られる）
    @GetMapping("/teams/{teamId}/summary")
    public ResponseEntity<TeamRatingSummary> findTeamSummary(@PathVariable long teamId) {
        return ResponseEntity.ok(ratingService.findTeamSummary(teamId));
    }
}
