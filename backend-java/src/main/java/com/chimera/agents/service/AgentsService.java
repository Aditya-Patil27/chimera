package com.chimera.agents.service;

import com.chimera.agents.dto.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.*;

@Service
public class AgentsService {

    private final WebClient webClient;

    public AgentsService(@Value("${ai.service.base-url}") String aiServiceUrl) {
        this.webClient = WebClient.builder()
                .baseUrl(aiServiceUrl)
                .build();
    }

    public List<String> getAvailableAgents() {
        return Arrays.asList("summarizer", "qa");
    }

    public Map<String, Object> checkAIServiceHealth() {
        try {
            // Attempt to call AI service health endpoint
            @SuppressWarnings("unchecked")
            Map<String, Object> response = (Map<String, Object>) webClient.get()
                    .uri("/health")
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();
            
            return Map.of(
                    "status", "healthy",
                    "aiService", response != null ? "UP" : "DOWN",
                    "timestamp", System.currentTimeMillis()
            );
        } catch (Exception e) {
            return Map.of(
                    "status", "disconnected",
                    "aiService", "DOWN",
                    "error", e.getMessage(),
                    "timestamp", System.currentTimeMillis()
            );
        }
    }

    public ProcessThreadResponse processThread(ProcessThreadRequest request) {
        long startTime = System.currentTimeMillis();
        
        try {
            // Forward request to AI service
            @SuppressWarnings("unchecked")
            Map<String, Object> aiResponse = (Map<String, Object>) webClient.post()
                    .uri("/process-thread")
                    .bodyValue(request)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();

            long endTime = System.currentTimeMillis();
            double processingTime = (endTime - startTime) / 1000.0;

            ProcessThreadResponse response = new ProcessThreadResponse();
            response.setResults(aiResponse != null ? aiResponse : new HashMap<>());
            response.setAgentsUsed(request.getAgents());
            response.setProcessingTime(processingTime);
            response.setStatus("success");

            return response;
        } catch (Exception e) {
            long endTime = System.currentTimeMillis();
            double processingTime = (endTime - startTime) / 1000.0;

            ProcessThreadResponse response = new ProcessThreadResponse();
            response.setResults(Map.of("error", e.getMessage()));
            response.setAgentsUsed(request.getAgents());
            response.setProcessingTime(processingTime);
            response.setStatus("error");

            return response;
        }
    }

    public AuthScoreResponse checkAuthScore(String email) {
        // Simulate auth score calculation
        Random random = new Random();
        int score = 70 + random.nextInt(31); // 70-100
        
        String status = score >= 90 ? "Excellent" : score >= 70 ? "Good" : "Needs Improvement";
        
        AuthScoreResponse.SecurityChecks checks = new AuthScoreResponse.SecurityChecks(
                "Valid",
                "Valid",
                score >= 90 ? "Valid" : "Partial"
        );
        
        return new AuthScoreResponse(score, status, checks);
    }

    public UserProfileDto getUserProfile(String userId) {
        // Mock user profile data
        UserProfileDto.Statistics stats = new UserProfileDto.Statistics(1234, 89, 2.5);
        
        return new UserProfileDto(
                "John Doe",
                "john.doe@company.com",
                "Product Manager",
                "January 2024",
                "👨‍💼",
                stats
        );
    }

    public List<ServiceStatusDto> getIntegrationStatus() {
        List<ServiceStatusDto> services = new ArrayList<>();
        
        // Frontend (always up since it's calling this API)
        services.add(new ServiceStatusDto(
                "Frontend",
                "healthy",
                "React + TypeScript",
                "⚛️",
                10L
        ));
        
        // Backend (this service)
        services.add(new ServiceStatusDto(
                "Backend",
                "healthy",
                "Spring Boot",
                "🍃",
                5L
        ));
        
        // AI Service
        try {
            long start = System.currentTimeMillis();
            webClient.get()
                    .uri("/health")
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();
            long responseTime = System.currentTimeMillis() - start;
            
            services.add(new ServiceStatusDto(
                    "AI Service",
                    "healthy",
                    "FastAPI + T5",
                    "🤖",
                    responseTime
            ));
        } catch (Exception e) {
            services.add(new ServiceStatusDto(
                    "AI Service",
                    "disconnected",
                    "FastAPI + T5",
                    "🤖",
                    0L
            ));
        }
        
        return services;
    }
}
