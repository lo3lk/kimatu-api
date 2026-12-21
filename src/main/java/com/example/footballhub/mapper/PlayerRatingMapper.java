package com.example.footballhub.mapper;

import com.example.footballhub.dto.PlayerRating;
import com.example.footballhub.dto.PlayerRatingSummary;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface PlayerRatingMapper {

    // 同じユーザーが同じ選手を評価していたら、上書きする
    @Insert("INSERT INTO player_ratings (user_id, player_id, shooting, passing, dribbling, defending, " +
            "physical, speed, comment, updated_at) " +
            "VALUES (#{userId}, #{playerId}, #{shooting}, #{passing}, #{dribbling}, #{defending}, " +
            "#{physical}, #{speed}, #{comment}, CURRENT_TIMESTAMP) " +
            "ON CONFLICT (user_id, player_id) DO UPDATE SET " +
            "shooting = EXCLUDED.shooting, passing = EXCLUDED.passing, dribbling = EXCLUDED.dribbling, " +
            "defending = EXCLUDED.defending, physical = EXCLUDED.physical, speed = EXCLUDED.speed, " +
            "comment = EXCLUDED.comment, updated_at = CURRENT_TIMESTAMP")
    void upsert(PlayerRating rating);

    @Select("SELECT user_id, player_id, shooting, passing, dribbling, defending, physical, speed, " +
            "comment, updated_at FROM player_ratings " +
            "WHERE user_id = #{userId} AND player_id = #{playerId}")
    PlayerRating findByUserAndPlayer(@Param("userId") long userId, @Param("playerId") long playerId);

    @Select("SELECT COUNT(*) AS count, AVG(shooting) AS shooting, AVG(passing) AS passing, " +
            "AVG(dribbling) AS dribbling, AVG(defending) AS defending, AVG(physical) AS physical, " +
            "AVG(speed) AS speed FROM player_ratings WHERE player_id = #{playerId}")
    PlayerRatingSummary findSummary(@Param("playerId") long playerId);
}
