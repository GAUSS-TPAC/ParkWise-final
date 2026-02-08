package com.kairos.backend_SmartParking.services;

import com.kairos.backend_SmartParking.dto.ImageMessage;
import com.kairos.backend_SmartParking.dto.PlateRecognitionResponse;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.*;
import java.nio.file.*;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Base64;
import java.util.UUID;

@Slf4j
@Service
public class ImageService {

    @Autowired
    private SimpMessagingTemplate messaging;

    @Autowired
    private PlateRecognitionService plateRecognitionService;

    @Value("${image.storage.path:./uploads/license-plates/}")
    private String storagePath;

    @Value("${image.storage.enabled:true}")
    private boolean storageEnabled;

    private Path storageFolder;
    private static final DateTimeFormatter DATE_FORMATTER =
            DateTimeFormatter.ofPattern("yyyy/MM/dd");

    // Constructeur simple sans logique
    public ImageService() {
        log.info("ImageService en cours de création...");
    }

    @PostConstruct
    public void init() {
        // Initialisation après injection des valeurs
        this.storageFolder = Paths.get(storagePath);
        log.info("ImageService initialisé - Dossier: {}", storageFolder.toAbsolutePath());
        ensureStorageFolder();
    }

    /**
     * Traite une image venant de ESP32 ou upload direct
     */
    public void handleIncomingImage(byte[] imgBytes) {
        log.info("Réception image - Taille: {} bytes", imgBytes.length);

        try {
            // 1. Sauvegarder l'image
            String savedPath = saveImageToDisk(imgBytes);

            // 2. Convertir en Base64 pour WebSocket
            String base64Image = Base64.getEncoder().encodeToString(imgBytes);

            // 3. Créer et envoyer le message WebSocket
            ImageMessage message = new ImageMessage();
            message.setImageBase64(base64Image);
            message.setTimestamp(LocalDateTime.now());
            message.setSource("ESP32_CAM");
            message.setFilePath(savedPath);

            // 4. Envoyer via WebSocket
            messaging.convertAndSend("/topic/parking", message);
            log.info("Image envoyée via WebSocket - Path: {}", savedPath);

        } catch (Exception e) {
            log.error("Erreur traitement image: {}", e.getMessage(), e);
        }
    }

    /**
     * Traite un message WebSocket avec image
     */
    public void processImage(ImageMessage msg) {
        log.info("Traitement image WebSocket - Source: {}", msg.getSource());

        try {
            // 1. Convertir Base64 en bytes
            byte[] imageBytes = Base64.getDecoder().decode(msg.getImageBase64());

            // 2. Sauvegarder
            String savedPath = saveImageToDisk(imageBytes);
            msg.setFilePath(savedPath);
            msg.setTimestamp(LocalDateTime.now());

            // 3. Reconnaissance de plaque (optionnel)
            if (msg.isRecognitionRequested()) {
                PlateRecognitionResponse recognition =
                        plateRecognitionService.recognizePlate(msg.getImageBase64(), "ENTRY");
                msg.setRecognitionResult(recognition);
                log.info("Plaque reconnue: {}", recognition.getLicensePlate());
            }

            // 4. Renvoyer le message mis à jour
            messaging.convertAndSend("/topic/parking", msg);
            log.info("Image traitée - Path: {}", savedPath);

        } catch (Exception e) {
            log.error("Erreur traitement WebSocket: {}", e.getMessage(), e);
        }
    }

    /**
     * Sauvegarde l'image sur le disque
     */
    private String saveImageToDisk(byte[] imgBytes) throws IOException {
        if (!storageEnabled) {
            log.warn("Stockage image désactivé");
            return "storage_disabled";
        }

        // 1. Vérifier dossier
        ensureStorageFolder();

        // 2. Créer structure par date
        String datePath = LocalDateTime.now().format(DATE_FORMATTER);
        Path dateFolder = storageFolder.resolve(datePath);
        Files.createDirectories(dateFolder);

        // 3. Générer nom de fichier unique
        String fileName = String.format("plate_%s_%s.jpg",
                LocalDateTime.now().format(DateTimeFormatter.ofPattern("HHmmss")),
                UUID.randomUUID().toString().substring(0, 8));

        Path filePath = dateFolder.resolve(fileName);

        // 4. Sauvegarder
        Files.write(filePath, imgBytes);
        log.info("Image sauvegardée: {}", filePath.toAbsolutePath());

        // 5. Retourner le chemin relatif
        return storageFolder.relativize(filePath).toString();
    }

    /**
     * Récupère une image sauvegardée
     */
    public byte[] getSavedImage(String relativePath) throws IOException {
        Path filePath = storageFolder.resolve(relativePath);
        if (Files.exists(filePath)) {
            return Files.readAllBytes(filePath);
        }
        throw new FileNotFoundException("Image non trouvée: " + relativePath);
    }

    /**
     * Vérifie et crée le dossier de stockage
     */
    private void ensureStorageFolder() {
        try {
            if (storageFolder == null) {
                log.error("storageFolder est null!");
                return;
            }

            if (!Files.exists(storageFolder)) {
                Files.createDirectories(storageFolder);
                log.info("Dossier créé: {}", storageFolder.toAbsolutePath());
            }

            // Vérifier les permissions
            if (!Files.isWritable(storageFolder)) {
                log.error("Pas de permission d'écriture: {}", storageFolder);
            }

        } catch (IOException e) {
            log.error("Erreur création dossier: {}", e.getMessage());
        }
    }

    /**
     * Obtient les statistiques de stockage
     */
    public StorageStats getStorageStats() throws IOException {
        if (!storageEnabled || storageFolder == null || !Files.exists(storageFolder)) {
            return new StorageStats(0, 0, 0);
        }

        long totalFiles = 0;
        long totalSize = 0;

        try (var paths = Files.walk(storageFolder)) {
            totalFiles = paths.filter(Files::isRegularFile).count();
        }

        try (var paths = Files.walk(storageFolder)) {
            totalSize = paths
                    .filter(Files::isRegularFile)
                    .mapToLong(path -> {
                        try {
                            return Files.size(path);
                        } catch (IOException e) {
                            return 0;
                        }
                    })
                    .sum();
        }

        long freeSpace = storageFolder.toFile().getFreeSpace();

        return new StorageStats(totalFiles, totalSize, freeSpace);
    }

    /**
     * Classe pour les statistiques de stockage
     */
    public record StorageStats(long totalFiles, long totalSizeBytes, long freeSpaceBytes) {
        public double getTotalSizeMB() {
            return totalSizeBytes / (1024.0 * 1024.0);
        }

        public double getFreeSpaceGB() {
            return freeSpaceBytes / (1024.0 * 1024.0 * 1024.0);
        }
    }
}