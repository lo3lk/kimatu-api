package com.example.footballhub.service;

import com.example.footballhub.dto.AppUser;
import com.example.footballhub.dto.PlayerRating;
import com.example.footballhub.dto.PlayerRatingRequest;
import com.example.footballhub.dto.PlayerRatingSummary;
import com.example.footballhub.dto.TeamRating;
import com.example.footballhub.dto.TeamRatingRequest;
import com.example.footballhub.dto.TeamRatingSummary;
import com.example.footballhub.repository.PlayerRatingRepository;
import com.example.footballhub.repository.PlayerRepository;
import com.example.footballhub.repository.TeamRatingRepository;
import com.example.footballhub.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class RatingService {
    private static final int MIN_SCORE = 1;
    private static final int MAX_SCORE = 10;
    private static final int MAX_COMMENT_LENGTH = 200;

    private final UserRepository userRepository;
    private final PlayerRepository playerRepository;
    private final PlayerRatingRepository playerRatingRepository;
    private final TeamRatingRepository teamRatingRepository;

    public RatingService(UserRepository userRepository,
                         PlayerRepository playerRepository,
                         PlayerRatingRepository playerRatingRepository,
                         TeamRatingRepository teamRatingRepository) {
        this.userRepository = userRepository;
        this.playerRepository = playerRepository;
        this.playerRatingRepository = playerRatingRepository;
        this.teamRatingRepository = teamRatingRepository;
    }

    // 選手の評価を保存する（同じ選手への再評価は上書き）
    public PlayerRating savePlayerRating(String username, long playerId, PlayerRatingRequest request) {
        long userId = findUserId(username);

        if (playerRepository.findByApiId(playerId) == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "選手が見つかりません");
        }

        validateScore(request.shooting(), "シュート");
        validateScore(request.passing(), "パス");
        validateScore(request.dribbling(), "ドリブル");
        validateScore(request.defending(), "守備");
        validateScore(request.physical(), "フィジカル");
        validateScore(request.speed(), "スピード");

        PlayerRating rating = new PlayerRating();

        rating.setUserId(userId);
        rating.setPlayerId(playerId);
        rating.setShooting(request.shooting());
        rating.setPassing(request.passing());
        rating.setDribbling(request.dribbling());
        rating.setDefending(request.defending());
        rating.setPhysical(request.physical());
        rating.setSpeed(request.speed());
        rating.setComment(normalizeComment(request.comment()));

        playerRatingRepository.save(rating);

        return playerRatingRepository.findByUserAndPlayer(userId, playerId);
    }

    // 自分が付けた選手の評価を取得する
    public PlayerRating findMyPlayerRating(String username, long playerId) {
        long userId = findUserId(username);
        PlayerRating rating = playerRatingRepository.findByUserAndPlayer(userId, playerId);

        if (rating == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "まだこの選手を評価していません");
        }

        return rating;
    }

    // 選手の評価の集計（誰でも見られる）
    public PlayerRatingSummary findPlayerSummary(long playerId) {
        return playerRatingRepository.findSummary(playerId);
    }

    // チームの評価を保存する（同じチームへの再評価は上書き）
    public TeamRating saveTeamRating(String username, long teamId, TeamRatingRequest request) {
        long userId = findUserId(username);

        validateScore(request.score(), "総合点");

        TeamRating rating = new TeamRating();

        rating.setUserId(userId);
        rating.setTeamId(teamId);
        rating.setScore(request.score());
        rating.setComment(normalizeComment(request.comment()));

        teamRatingRepository.save(rating);

        return teamRatingRepository.findByUserAndTeam(userId, teamId);
    }

    // 自分が付けたチームの評価を取得する
    public TeamRating findMyTeamRating(String username, long teamId) {
        long userId = findUserId(username);
        TeamRating rating = teamRatingRepository.findByUserAndTeam(userId, teamId);

        if (rating == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "まだこのチームを評価していません");
        }

        return rating;
    }

    // チームの評価の集計（誰でも見られる）
    public TeamRatingSummary findTeamSummary(long teamId) {
        return teamRatingRepository.findSummary(teamId);
    }

    // ログイン中のユーザー名から user_id を取る
    private long findUserId(String username) {
        AppUser user = userRepository.findByUsername(username);

        if (user == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "ログインし直してください");
        }

        return user.getUserId();
    }

    private void validateScore(int score, String label) {
        if (score < MIN_SCORE || score > MAX_SCORE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    label + "は1〜10で入力してください");
        }
    }

    // コメントの前後の空白を消し、空なら null にする
    private String normalizeComment(String comment) {
        if (comment == null) {
            return null;
        }

        String trimmed = comment.trim();

        if (trimmed.isEmpty()) {
            return null;
        }

        if (trimmed.length() > MAX_COMMENT_LENGTH) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "コメントは200文字以内で入力してください");
        }

        return trimmed;
    }
}
