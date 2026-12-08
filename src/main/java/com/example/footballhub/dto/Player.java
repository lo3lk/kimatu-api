package com.example.footballhub.dto;

import lombok.Data;

@Data
public class Player {
    private long apiId;
    private String name;
    private Integer age;
    private String nationality;
    private String height;
    private String weight;
    private Integer number;
    private String position;
    private String photo;
    private long teamId;
    private String teamName;
    private String teamLogo;
    private Integer season;
    private Integer profileSeason;
}
