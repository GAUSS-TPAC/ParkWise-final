import cv2
import easyocr
import sys
import os

# Hide the "Neither CUDA nor MPS are available" warning for cleaner output
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'

def get_plate_number(image_path):
    try:
        reader = easyocr.Reader(['en'], gpu=False) # Set gpu=True if you have one
        img = cv2.imread(image_path)

        if img is None:
            return "ERROR: Image not found"

        # Pre-processing for better accuracy
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

        results = reader.readtext(gray)

        # Logic to find the most likely plate (longest string or highest confidence)
        if not results:
            return "NOT_FOUND"

        # Sort by confidence and return the best text
        results.sort(key=lambda x: x[2], reverse=True)
        return results[0][1] # Return the text of the highest confidence result

    except Exception as e:
        return f"ERROR: {str(e)}"

if __name__ == "__main__":
    if len(sys.argv) > 1:
        print(get_plate_number(sys.argv[1]))