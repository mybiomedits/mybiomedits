// Samples A0 at 250 Hz and prints one value per line at 115200 baud.
// Open the Serial plotter tool on the class site and press Connect.
const unsigned long PERIOD_US = 4000;  // 1 / 250 Hz
unsigned long nextSample;

void setup() {
  Serial.begin(115200);
  nextSample = micros();
}

void loop() {
  if ((long)(micros() - nextSample) >= 0) {
    nextSample += PERIOD_US;
    Serial.println(analogRead(A0));
  }
}
