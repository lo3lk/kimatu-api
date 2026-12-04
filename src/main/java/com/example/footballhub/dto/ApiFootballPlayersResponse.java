package com.example.footballhub.dto;

import lombok.Data;

import java.util.List;

@Data
public class ApiFootballPlayersResponse {
    private Object errors;
    private Paging paging;
    private List<Entry> response;

    @Data
    public static class Paging {
        private int current;
        private int total;
    }

    @Data
    public static class Entry {
        private Profile player;
        private List<Statistics> statistics;
    }

    @Data
    public static class Profile {
        private long id;
        private String name;
        private Integer age;
        private String nationality;
        private String height;
        private String weight;
        private String photo;
    }

    @Data
    public static class Statistics {
        private Team team;
        private Games games;
    }

    @Data
    public static class Team {
        private long id;
        private String name;
        private String logo;
    }

    @Data
    public static class Games {
        private Integer number;
        private String position;
    }
}
