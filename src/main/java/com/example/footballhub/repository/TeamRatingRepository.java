package com.example.footballhub.repository;

import com.example.footballhub.dto.TeamRating;
import com.example.footballhub.dto.TeamRatingSummary;
import com.example.footballhub.mapper.TeamRatingMapper;
import org.springframework.stereotype.Repository;

@Repository
public class TeamRatingRepository {
    private final TeamRatingMapper teamRatingMapper;

    public TeamRatingRepository(TeamRatingMapper teamRatingMapper) {
        this.teamRatingMapper = teamRatingMapper;
    }

    public void save(TeamRating rating) {
        teamRatingMapper.upsert(rating);
    }

    public TeamRating findByUserAndTeam(long userId, long teamId) {
        return teamRatingMapper.findByUserAndTeam(userId, teamId);
    }

    public TeamRatingSummary findSummary(long teamId) {
        return teamRatingMapper.findSummary(teamId);
    }
}
