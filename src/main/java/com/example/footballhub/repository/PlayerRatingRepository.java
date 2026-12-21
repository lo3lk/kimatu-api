package com.example.footballhub.repository;

import com.example.footballhub.dto.PlayerRating;
import com.example.footballhub.dto.PlayerRatingSummary;
import com.example.footballhub.mapper.PlayerRatingMapper;
import org.springframework.stereotype.Repository;

@Repository
public class PlayerRatingRepository {
    private final PlayerRatingMapper playerRatingMapper;

    public PlayerRatingRepository(PlayerRatingMapper playerRatingMapper) {
        this.playerRatingMapper = playerRatingMapper;
    }

    public void save(PlayerRating rating) {
        playerRatingMapper.upsert(rating);
    }

    public PlayerRating findByUserAndPlayer(long userId, long playerId) {
        return playerRatingMapper.findByUserAndPlayer(userId, playerId);
    }

    public PlayerRatingSummary findSummary(long playerId) {
        return playerRatingMapper.findSummary(playerId);
    }
}
