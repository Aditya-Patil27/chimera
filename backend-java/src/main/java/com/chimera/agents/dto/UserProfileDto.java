package com.chimera.agents.dto;

public class UserProfileDto {
    private String name;
    private String email;
    private String role;
    private String joinDate;
    private String avatar;
    private Statistics statistics;

    public UserProfileDto() {
    }

    public UserProfileDto(String name, String email, String role, String joinDate, String avatar, Statistics statistics) {
        this.name = name;
        this.email = email;
        this.role = role;
        this.joinDate = joinDate;
        this.avatar = avatar;
        this.statistics = statistics;
    }

    // Getters and Setters
    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getJoinDate() {
        return joinDate;
    }

    public void setJoinDate(String joinDate) {
        this.joinDate = joinDate;
    }

    public String getAvatar() {
        return avatar;
    }

    public void setAvatar(String avatar) {
        this.avatar = avatar;
    }

    public Statistics getStatistics() {
        return statistics;
    }

    public void setStatistics(Statistics statistics) {
        this.statistics = statistics;
    }

    public static class Statistics {
        private Integer emailsProcessed;
        private Integer aiSessions;
        private Double averageProcessingTime;

        public Statistics() {
        }

        public Statistics(Integer emailsProcessed, Integer aiSessions, Double averageProcessingTime) {
            this.emailsProcessed = emailsProcessed;
            this.aiSessions = aiSessions;
            this.averageProcessingTime = averageProcessingTime;
        }

        // Getters and Setters
        public Integer getEmailsProcessed() {
            return emailsProcessed;
        }

        public void setEmailsProcessed(Integer emailsProcessed) {
            this.emailsProcessed = emailsProcessed;
        }

        public Integer getAiSessions() {
            return aiSessions;
        }

        public void setAiSessions(Integer aiSessions) {
            this.aiSessions = aiSessions;
        }

        public Double getAverageProcessingTime() {
            return averageProcessingTime;
        }

        public void setAverageProcessingTime(Double averageProcessingTime) {
            this.averageProcessingTime = averageProcessingTime;
        }
    }
}
