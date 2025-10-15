package com.chimera.agents.controller;

import com.chimera.agents.dto.*;
import com.chimera.agents.service.AgentsService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/agents")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001", "http://localhost:5173"})
public class AgentsController {

    private final AgentsService agentsService;

    public AgentsController(AgentsService agentsService) {
        this.agentsService = agentsService;
    }

    /**
     * Get list of available AI agents
     */
    @GetMapping("/available")
    public ResponseEntity<Map<String, Object>> getAvailableAgents() {
        List<String> agents = agentsService.getAvailableAgents();
        return ResponseEntity.ok(Map.of(
                "available_agents", agents,
                "count", agents.size()
        ));
    }

    /**
     * Check AI service health status
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> checkHealth() {
        Map<String, Object> health = agentsService.checkAIServiceHealth();
        return ResponseEntity.ok(health);
    }

    /**
     * Process email thread with selected agents
     */
    @PostMapping("/process-thread")
    public ResponseEntity<ProcessThreadResponse> processThread(@RequestBody ProcessThreadRequest request) {
        if (request.getThreadData() == null || request.getAgents() == null || request.getAgents().isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        
        ProcessThreadResponse response = agentsService.processThread(request);
        return ResponseEntity.ok(response);
    }

    /**
     * Summarize email thread
     */
    @PostMapping("/summarize-thread")
    public ResponseEntity<ProcessThreadResponse> summarizeThread(@RequestBody ProcessThreadRequest request) {
        // Set agents to only summarizer
        request.setAgents(List.of("summarizer"));
        ProcessThreadResponse response = agentsService.processThread(request);
        return ResponseEntity.ok(response);
    }

    /**
     * Answer question about email thread
     */
    @PostMapping("/answer-question")
    public ResponseEntity<ProcessThreadResponse> answerQuestion(@RequestBody Map<String, Object> request) {
        ProcessThreadRequest processRequest = new ProcessThreadRequest();
        processRequest.setAgents(List.of("qa"));
        // Extract threadData from request map
        // This would need proper mapping in a real implementation
        ProcessThreadResponse response = agentsService.processThread(processRequest);
        return ResponseEntity.ok(response);
    }

    /**
     * Check email authentication score
     */
    @PostMapping("/auth-score")
    public ResponseEntity<AuthScoreResponse> checkAuthScore(@RequestBody Map<String, String> request) {
        String email = request.getOrDefault("email", "user@example.com");
        AuthScoreResponse response = agentsService.checkAuthScore(email);
        return ResponseEntity.ok(response);
    }

    /**
     * Get user profile
     */
    @GetMapping("/profile")
    public ResponseEntity<UserProfileDto> getUserProfile(@RequestParam(required = false) String userId) {
        UserProfileDto profile = agentsService.getUserProfile(userId);
        return ResponseEntity.ok(profile);
    }

    /**
     * Get integration status of all services
     */
    @GetMapping("/integration-status")
    public ResponseEntity<Map<String, Object>> getIntegrationStatus() {
        List<ServiceStatusDto> services = agentsService.getIntegrationStatus();
        
        long healthyCount = services.stream()
                .filter(s -> "healthy".equals(s.getStatus()))
                .count();
        
        return ResponseEntity.ok(Map.of(
                "services", services,
                "totalServices", services.size(),
                "healthyServices", healthyCount,
                "overallStatus", healthyCount == services.size() ? "healthy" : "degraded"
        ));
    }

    /**
     * Get dashboard statistics
     */
    @GetMapping("/dashboard/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        return ResponseEntity.ok(Map.of(
                "uptime", "99.9%",
                "latency", "45ms",
                "totalEmails", 1234,
                "activeUsers", 89,
                "aiSessions", 567
        ));
    }
}
