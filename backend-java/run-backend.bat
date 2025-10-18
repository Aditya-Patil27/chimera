@echo off
REM Set database URL environment variable
set DATABASE_URL=jdbc:postgresql://buvxtcjgkkjiygjwlipg.supabase.co:5432/oops_cp?user=postgres^&password=aditya2721

REM Start Spring Boot application
mvn spring-boot:run
