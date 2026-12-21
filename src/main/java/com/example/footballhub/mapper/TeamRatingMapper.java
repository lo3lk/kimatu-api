package com.example.footballhub.mapper;

import com.example.footballhub.dto.TeamRating;
import com.example.footballhub.dto.TeamRatingSummary;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface TeamRatingMapper {

    // 同じユーザーが同じチームを評価していたら、上書きする
    @Insert("INSERT INTO team_ratings (user_id, team_id, score, comment, updated_at) " +
            "VALUES (#{userId}, #{teamId}, #{score}, #{comment}, CURRENT_TIMESTAMP) " +
            "ON CONFLICT (user_id, team_id) DO UPDATE SET " +
            "score = EXCLUDED.score, comment = EXCLUDED.comment, updated_at = CURRENT_TIMESTAMP")
    void upsert(TeamRating rating);

    @Select("SELECT user_id, team_id, score, comment, updated_at FROM team_ratings " +
            "WHERE user_id = #{userId} AND team_id = #{teamId}")
    TeamRating findByUserAndTeam(@Param("userId") long userId, @Param("teamId") long teamId);

    @Select("SELECT COUNT(*) AS count, AVG(score) AS score FROM team_ratings WHERE team_id = #{teamId}")
    TeamRatingSummary findSummary(@Param("teamId") long teamId);
}
