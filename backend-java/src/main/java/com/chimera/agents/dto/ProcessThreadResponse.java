package com.chimera.agents.dto;

import java.util.List;
import java.util.Map;

public class ProcessThreadResponse {
    private Map<String, Object> results;
    private List<String> agentsUsed;
    private Double processingTime;
    private String status;

    public ProcessThreadResponse() {
    }

    public ProcessThreadResponse(Map<String, Object> results, List<String> agentsUsed, Double processingTime, String status) {
        this.results = results;
        this.agentsUsed = agentsUsed;
        this.processingTime = processingTime;
        this.status = status;
    }

    // Getters and Setters
    public Map<String, Object> getResults() {
        return results;
    }

    public void setResults(Map<String, Object> results) {
        this.results = results;
    }

    public List<String> getAgentsUsed() {
        return agentsUsed;
    }

    public void setAgentsUsed(List<String> agentsUsed) {
        this.agentsUsed = agentsUsed;
    }

    public Double getProcessingTime() {
        return processingTime;
    }

    public void setProcessingTime(Double processingTime) {
        this.processingTime = processingTime;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
