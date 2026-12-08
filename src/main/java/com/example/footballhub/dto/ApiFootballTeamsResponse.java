package com.example.footballhub.dto;

import lombok.Data;

import java.util.List;

@Data
public class ApiFootballTeamsResponse {
    private Object errors;
    private List<Entry> response;

    @Data
    public static class Entry {
        private Team team;
        private Venue venue;
    }

    @Data
    public static class Venue {
        private String name;
    }
}
