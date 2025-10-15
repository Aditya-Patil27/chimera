package com.chimera.agents.dto;

public class AuthScoreResponse {
    private Integer score;
    private String status;
    private SecurityChecks securityChecks;

    public AuthScoreResponse() {
    }

    public AuthScoreResponse(Integer score, String status, SecurityChecks securityChecks) {
        this.score = score;
        this.status = status;
        this.securityChecks = securityChecks;
    }

    // Getters and Setters
    public Integer getScore() {
        return score;
    }

    public void setScore(Integer score) {
        this.score = score;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public SecurityChecks getSecurityChecks() {
        return securityChecks;
    }

    public void setSecurityChecks(SecurityChecks securityChecks) {
        this.securityChecks = securityChecks;
    }

    public static class SecurityChecks {
        private String spf;
        private String dkim;
        private String dmarc;

        public SecurityChecks() {
        }

        public SecurityChecks(String spf, String dkim, String dmarc) {
            this.spf = spf;
            this.dkim = dkim;
            this.dmarc = dmarc;
        }

        // Getters and Setters
        public String getSpf() {
            return spf;
        }

        public void setSpf(String spf) {
            this.spf = spf;
        }

        public String getDkim() {
            return dkim;
        }

        public void setDkim(String dkim) {
            this.dkim = dkim;
        }

        public String getDmarc() {
            return dmarc;
        }

        public void setDmarc(String dmarc) {
            this.dmarc = dmarc;
        }
    }
}
