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

    public List<Player> findByTeamId(long teamId) {
        return playerMapper.findByTeamId(teamId);
    }

    @Transactional
    public void replaceTeamPlayers(long teamId, List<Player> players) {
        playerMapper.deleteByTeamId(teamId);
        for (Player player : players) {
            playerMapper.insertOrUpdate(player);
        }
    }
}
