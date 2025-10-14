package com.chimera.config;

import javax.sql.DataSource;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.jdbc.DataSourceBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.util.StringUtils;

@Configuration
public class DataSourceConfig {

    @Value("${JDBC_DATABASE_URL:}")
    private String jdbcDatabaseUrl;

    @Value("${DATABASE_URL:}")
    private String databaseUrl;

    @Value("${DB_USERNAME:postgres}")
    private String username;

    @Value("${DB_PASSWORD:password}")
    private String password;

    @Bean
    public DataSource dataSource() {
        String finalUrl = resolveJdbcUrl();
        if (!StringUtils.hasText(finalUrl)) {
            throw new IllegalStateException("No JDBC database URL configured. Please set JDBC_DATABASE_URL or DATABASE_URL.");
        }
        return DataSourceBuilder.create()
                .url(finalUrl)
                .username(username)
                .password(password)
                .build();
    }

    private String resolveJdbcUrl() {
        if (StringUtils.hasText(jdbcDatabaseUrl)) {
            return jdbcDatabaseUrl;
        }
        if (StringUtils.hasText(databaseUrl)) {
            if (databaseUrl.startsWith("jdbc:")) {
                return databaseUrl;
            }
            if (databaseUrl.startsWith("postgresql://")) {
                return "jdbc:" + databaseUrl;
            }
        }
        return null;
    }
}
