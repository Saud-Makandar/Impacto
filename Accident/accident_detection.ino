// ============================================================
// Arduino Code — Accident Detection with FSR + HC-05 Bluetooth
// 
// What this does:
//   - Reads the FSR (Force Sensitive Resistor) analog value
//   - If the force exceeds the threshold, sends "ACCIDENT"
//     via Bluetooth (HC-05 module) to the laptop
// 
// Wiring:
//   FSR one leg → 5V
//   FSR other leg → A0 and also to a 10kΩ resistor → GND
//   (This creates a voltage divider)
//
//   HC-05 TX  → Arduino pin 10 (RX for SoftwareSerial)
//   HC-05 RX  → Arduino pin 11 (TX for SoftwareSerial) via voltage divider
//   HC-05 VCC → 5V
//   HC-05 GND → GND
// ============================================================

#include <SoftwareSerial.h>

// Use pins 10 and 11 for Bluetooth (RX, TX)
SoftwareSerial bluetooth(10, 11);

// FSR is connected to analog pin A0
const int FSR_PIN = A0;

// Threshold: readings above this = accident
// Range is 0–1023. Adjust this based on your testing.
// Start with 700 and adjust up or down as needed.
const int THRESHOLD = 700;

// How long to wait before sending another alert (milliseconds)
// 5000 = 5 seconds. Prevents spamming the laptop.
const unsigned long COOLDOWN_MS = 5000;

unsigned long lastAlertTime = 0; // Tracks when the last alert was sent

void setup() {
  Serial.begin(9600);      // For debugging in Arduino Serial Monitor
  bluetooth.begin(9600);   // Must match HC-05 baud rate (default is 9600)
  Serial.println("System started. Monitoring for impacts...");
}

void loop() {
  int fsrValue = analogRead(FSR_PIN); // Read force value (0 to 1023)

  // Print value to Serial Monitor for testing
  Serial.print("FSR Value: ");
  Serial.println(fsrValue);

  // Check if force exceeds threshold AND cooldown period has passed
  unsigned long now = millis();
  if (fsrValue > THRESHOLD && (now - lastAlertTime) > COOLDOWN_MS) {
    lastAlertTime = now;             // Update last alert time
    bluetooth.println("ACCIDENT");   // Send message to laptop via Bluetooth
    Serial.println(">>> ACCIDENT sent via Bluetooth!");
  }

  delay(100); // Check every 100ms (10 times per second)
}
