package com.example.footballhub.dto;

import lombok.Data;

import java.util.List;

@Data
public class ApiFootballSquadResponse {
    private Object errors;
    private List<Squad> response;

    @Data
    public static class Squad {
        private Team team;
        private List<SquadPlayer> players;
    }

    @Data
    public static class Team {
        private long id;
        private String name;
        private String logo;
    }

    @Data
    public static class SquadPlayer {
        private long id;
        private String name;
        private Integer age;
        private Integer number;
        private String position;
        private String photo;
    }
}
