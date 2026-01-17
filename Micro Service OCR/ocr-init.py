import cv2
import easyocr

reader = easyocr.Reader(['en'])

cap = cv2.VideoCapture(0)
if not cap.isOpened():
    print("❌ Error: Cannot access the camera.")
    exit()

print("📷 Camera started. Press Ctrl + C to stop.\n")

while True:
    ret, frame = cap.read()
    if not ret:
        continue

    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    results = reader.readtext(gray)

    for (_, text, prob) in results:
        print(f"📝 Detected: {text} (Confidence: {prob:.2f})")
