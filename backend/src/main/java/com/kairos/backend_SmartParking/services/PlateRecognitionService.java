package com.kairos.backend_SmartParking.services;

import com.kairos.backend_SmartParking.dto.PlateRecognitionRequest;
import com.kairos.backend_SmartParking.dto.PlateRecognitionResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.HttpClientErrorException;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@Service
public class PlateRecognitionService {

    @Value("${python.microservice.url:http://localhost:5000}")
    private String pythonServiceUrl;

    @Value("${python.microservice.timeout:5000}")
    private int timeoutMs;

    private final RestTemplate restTemplate;

    public PlateRecognitionService() {
        this.restTemplate = new RestTemplate();
    }

    public PlateRecognitionResponse recognizePlate(String imageBase64, String direction) {
        long startTime = System.currentTimeMillis();

        try {
            // 1. Préparer la requête pour Python
            PlateRecognitionRequest request = new PlateRecognitionRequest();
            request.setImageBase64(imageBase64);
            request.setDirection(direction);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<PlateRecognitionRequest> entity = new HttpEntity<>(request, headers);

            // 2. Appeler le microservice Python
            String url = pythonServiceUrl + "/api/recognize";
            log.debug("Calling Python service: {}", url);

            ResponseEntity<PlateRecognitionResponse> response = restTemplate.exchange(
                    url,
                    HttpMethod.POST,
                    entity,
                    PlateRecognitionResponse.class
            );

            // 3. Calcul du temps de traitement
            long processingTime = System.currentTimeMillis() - startTime;

            if (response.getBody() != null) {
                response.getBody().setProcessingTimeMs(processingTime);
                log.info("Python recognition took {} ms", processingTime);
            }

            return response.getBody();

        } catch (HttpClientErrorException e) {
            log.error("Python service error: {} - {}", e.getStatusCode(), e.getResponseBodyAsString());
            return createErrorResponse("Service Python indisponible: " + e.getMessage());

        } catch (Exception e) {
            log.error("Recognition error: {}", e.getMessage(), e);
            return createErrorResponse("Erreur de reconnaissance: " + e.getMessage());
        }
    }

    public PlateRecognitionResponse recognizePlateFallback(String imageBase64) {
        // Fallback simple pour tests/développement
        log.warn("Using FALLBACK recognition (development mode)");

        // Simulation de reconnaissance
        PlateRecognitionResponse response = new PlateRecognitionResponse();
        response.setSuccess(true);
        response.setLicensePlate("DEV-" + System.currentTimeMillis() % 1000);
        response.setConfidence(0.95f);
        response.setProcessingTimeMs(100L);

        return response;
    }

    private PlateRecognitionResponse createErrorResponse(String errorMessage) {
        PlateRecognitionResponse response = new PlateRecognitionResponse();
        response.setSuccess(false);
        response.setErrorMessage(errorMessage);
        response.setProcessingTimeMs(0L);
        return response;
    }

    // Méthode de test de santé du service Python
    public boolean isPythonServiceHealthy() {
        try {
            String healthUrl = pythonServiceUrl + "/health";
            ResponseEntity<String> response = restTemplate.getForEntity(healthUrl, String.class);
            return response.getStatusCode() == HttpStatus.OK;
        } catch (Exception e) {
            log.warn("Python service health check failed: {}", e.getMessage());
            return false;
        }
    }
}