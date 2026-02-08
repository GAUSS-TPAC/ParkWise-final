package com.kairos.backend_SmartParking.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor

public class ImageMessage {
    private String imageBase64;           // Image en Base64
    private LocalDateTime timestamp;      // Heure de capture
    private String source;               // ESP32, Web, etc.
    private String filePath;             // Chemin de sauvegarde
    private String cameraId;             // ID de la caméra
    private boolean recognitionRequested = false;
    private PlateRecognitionResponse recognitionResult; // Résultat reconnaissance

    // Constructeur pour compatibilité

    public ImageMessage(String imageBase64) {
        this.imageBase64 = imageBase64;
        this.timestamp = LocalDateTime.now();
        this.source = "UNKNOWN";
    }
}
