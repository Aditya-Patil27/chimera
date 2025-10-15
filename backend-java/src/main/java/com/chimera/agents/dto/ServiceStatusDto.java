package com.chimera.agents.dto;

public class ServiceStatusDto {
    private String name;
    private String status;
    private String technology;
    private String icon;
    private Long responseTime;

    public ServiceStatusDto() {
    }

    public ServiceStatusDto(String name, String status, String technology, String icon, Long responseTime) {
        this.name = name;
        this.status = status;
        this.technology = technology;
        this.icon = icon;
        this.responseTime = responseTime;
    }

    // Getters and Setters
    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getTechnology() {
        return technology;
    }

    public void setTechnology(String technology) {
        this.technology = technology;
    }

    public String getIcon() {
        return icon;
    }

    public void setIcon(String icon) {
        this.icon = icon;
    }

    public Long getResponseTime() {
        return responseTime;
    }

    public void setResponseTime(Long responseTime) {
        this.responseTime = responseTime;
    }
}
