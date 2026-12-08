package com.example.footballhub.dto;

import lombok.Data;

@Data
public class Team {
    private long id;
    private String name;
    private String code;
    private String country;
    private Integer founded;
    private Boolean national;
    private String logo;
    private String venueName;
}
