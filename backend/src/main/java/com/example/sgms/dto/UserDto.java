package com.example.sgms.dto;

import com.example.sgms.entity.User;

public class UserDto {
    private Long id;
    private String name;
    private String email;
    private String role;
    private Long boardId;
    private Long clubId;
    private String boardName;
    private String clubName;

    public UserDto(User user) {
        this.id = user.getId();
        this.name = user.getName();
        this.email = user.getEmail();
        this.role = user.getRole();
        if (user.getBoard() != null) {
            this.boardId = user.getBoard().getId();
            this.boardName = user.getBoard().getName();
        }
        if (user.getClub() != null) {
            this.clubId = user.getClub().getId();
            this.clubName = user.getClub().getName();
        }
    }

    // Getters
    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getRole() {
        return role;
    }

    public Long getBoardId() {
        return boardId;
    }

    public Long getClubId() {
        return clubId;
    }

    public String getBoardName() {
        return boardName;
    }

    public String getClubName() {
        return clubName;
    }
}
