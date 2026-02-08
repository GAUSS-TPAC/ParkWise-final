package com.kairos.backend_SmartParking.services;

import org.springframework.stereotype.Service;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.File;

@Service
public class OCRService {

    public String extractPlateNumber(String imagePath) {
        try {
            // Path to your python executable and script
            String pythonPath = "python"; // or the full path to python.exe
            String scriptPath = "C:/Users/VICTUS/ocr_engine.py";

            ProcessBuilder pb = new ProcessBuilder(pythonPath, scriptPath, imagePath);
            pb.redirectErrorStream(true);
            Process process = pb.start();

            BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()));
            String line;
            StringBuilder output = new StringBuilder();

            while ((line = reader.readLine()) != null) {
                // Ignore the EasyOCR/Torch warnings, only grab the plate
                if (!line.contains("UserWarning") && !line.contains("defaulting to CPU")) {
                    output.append(line);
                }
            }

            int exitCode = process.waitFor();
            return output.toString().trim();

        } catch (Exception e) {
            e.printStackTrace();
            return "PROCESSING_ERROR";
        }
    }
}
