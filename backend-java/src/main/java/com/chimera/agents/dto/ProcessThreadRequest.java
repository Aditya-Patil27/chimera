package com.chimera.agents.dto;

import java.util.List;

public class ProcessThreadRequest {
    private ThreadDataDto threadData;
    private List<String> agents;

    public ProcessThreadRequest() {
    }

    public ProcessThreadRequest(ThreadDataDto threadData, List<String> agents) {
        this.threadData = threadData;
        this.agents = agents;
    }

    // Getters and Setters
    public ThreadDataDto getThreadData() {
        return threadData;
    }

    public void setThreadData(ThreadDataDto threadData) {
        this.threadData = threadData;
    }

    public List<String> getAgents() {
        return agents;
    }

    public void setAgents(List<String> agents) {
        this.agents = agents;
    }
}
