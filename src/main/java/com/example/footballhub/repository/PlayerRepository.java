package com.example.footballhub.repository;

import com.example.footballhub.dto.Player;
import com.example.footballhub.mapper.PlayerMapper;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Repository
public class PlayerRepository {
    private final PlayerMapper playerMapper;

    public PlayerRepository(PlayerMapper playerMapper) {
        this.playerMapper = playerMapper;
    }

    public List<Player> findByTeamIdAndSeason(long teamId, int season) {
        return playerMapper.findByTeamIdAndSeason(teamId, season);
    }

    public List<Player> findAllBySeason(int season) {
        return playerMapper.findAllBySeason(season);
    }

    public Player findByApiId(long apiId) {
        return playerMapper.findByApiId(apiId);
    }

    public List<Player> findByFilters(int season, Integer teamId, String keyword,
                                      String position, String nationality) {
        return playerMapper.findByFilters(season, teamId, keyword, position, nationality);
    }

    @Transactional
    public void replaceTeamPlayers(long teamId, int season, int profileSeason, List<Player> players) {
        playerMapper.deleteByTeamIdAndSeason(teamId, season);
        for (Player player : players) {
            player.setSeason(season);
            player.setProfileSeason(profileSeason);
            playerMapper.insertOrUpdate(player);
        }
    }
}
