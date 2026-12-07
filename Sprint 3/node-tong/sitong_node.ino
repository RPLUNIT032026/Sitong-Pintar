// Node Tong Sampah (Deployment Diagram): ESP32 + sensor jarak HC-SR04 -> kirim data jarak ke server via Wi-Fi
#include <WiFi.h>
#include <HTTPClient.h>
const char* WIFI_SSID = "NAMA_WIFI";
const char* WIFI_PASS = "PASSWORD_WIFI";
const char* URL = "http://192.168.1.10/sitong-pintar/api/index.php?a=sensor"; // IP komputer server
const char* API_KEY = "ganti-kunci-sensor-ini";                               // sama dengan SENSOR_KEY di api/config.php
const int BIN_ID = 1;                                                         // id tong di database
const int TRIG = 5, ECHO = 18;
long bacaJarakCm() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10); digitalWrite(TRIG, LOW);
  long us = pulseIn(ECHO, HIGH, 30000);
  return us * 0.034 / 2;
}
void setup() {
  Serial.begin(115200); pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
}
void loop() {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http; http.begin(URL);
    http.addHeader("Content-Type", "application/json"); http.addHeader("X-API-KEY", API_KEY);
    String body = "{\"bin_id\":" + String(BIN_ID) + ",\"jarak\":" + String(bacaJarakCm()) + "}";
    int kode = http.POST(body);
    Serial.println(String(kode) + " " + http.getString());   // balasan: konfirmasi data
    http.end();
  }
  delay(10000);   // kirim tiap 10 detik
}
