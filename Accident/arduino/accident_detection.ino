// ============================================================
// accident_detection.ino
//
// Wiring:
//   FSR leg 1  → 5V
//   FSR leg 2  → A0  +  10kΩ resistor → GND  (voltage divider)
//   HC-05 TX   → Arduino pin 10
//   HC-05 RX   → Arduino pin 11  (use a voltage divider: 1kΩ + 2kΩ)
//   HC-05 VCC  → 5V
//   HC-05 GND  → GND
//
// Disconnect HC-05 TX/RX before uploading, reconnect after.
// ============================================================

#include <SoftwareSerial.h>

SoftwareSerial bluetooth(10, 11);  // RX=10, TX=11

const int FSR_PIN        = A0;
const int THRESHOLD      = 700;       // 0–1023, adjust as needed
const unsigned long COOLDOWN_MS = 5000;  // 5s between alerts

unsigned long lastAlert = 0;

void setup() {
  Serial.begin(9600);
  bluetooth.begin(9600);
  Serial.println("Accident detection started.");
}

void loop() {
  int val = analogRead(FSR_PIN);
  Serial.print("FSR: ");
  Serial.println(val);

  unsigned long now = millis();
  if (val > THRESHOLD && (now - lastAlert) > COOLDOWN_MS) {
    lastAlert = now;
    bluetooth.println("ACCIDENT");
    Serial.println(">> ACCIDENT sent!");
  }

  delay(100);
}
