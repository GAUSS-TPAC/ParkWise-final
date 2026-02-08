package com.kairos.backend_SmartParking.controllers;

import com.kairos.backend_SmartParking.dto.ImageMessage;
import com.kairos.backend_SmartParking.services.ImageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Path;
import java.nio.file.Paths;

@Slf4j
@RestController
@RequestMapping("/api/images")
@RequiredArgsConstructor
@Tag(name = "Images", description = "Gestion des images de plaques")
public class ImageController {

    private final ImageService imageService;

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Uploader une image de plaque")
    public ResponseEntity<String> uploadImage(
            @RequestParam("file") MultipartFile file,
            @RequestParam("cameraId") String cameraId) {

        try {
            log.info("Upload image - Camera: {}, Taille: {}",
                    cameraId, file.getSize());

            // Convertir en bytes
            byte[] imageBytes = file.getBytes();

            // Traiter l'image
            imageService.handleIncomingImage(imageBytes);

            return ResponseEntity.ok("Image uploadée avec succès");

        } catch (Exception e) {
            log.error("Erreur upload image: {}", e.getMessage());
            return ResponseEntity.internalServerError()
                    .body("Erreur: " + e.getMessage());
        }
    }

    @GetMapping("/{date}/{filename}")
    @Operation(summary = "Récupérer une image sauvegardée")
    public ResponseEntity<Resource> getImage(
            @PathVariable String date,
            @PathVariable String filename) {

        try {
            // Construire le chemin
            String relativePath = date + "/" + filename;
            byte[] imageBytes = imageService.getSavedImage(relativePath);

            // Créer une ressource temporaire
            Resource resource = new org.springframework.core.io.ByteArrayResource(imageBytes);

            return ResponseEntity.ok()
                    .contentType(MediaType.IMAGE_JPEG)
                    .header(HttpHeaders.CONTENT_DISPOSITION,
                            "inline; filename=\"" + filename + "\"")
                    .body(resource);

        } catch (Exception e) {
            log.error("Erreur récupération image: {}", e.getMessage());
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/stats")
    @Operation(summary = "Statistiques de stockage")
    public ResponseEntity<ImageService.StorageStats> getStorageStats() {
        try {
            ImageService.StorageStats stats = imageService.getStorageStats();
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            log.error("Erreur stats: {}", e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }
}