/* EDIT THIS FILE to update the home page. Empty fields and empty lists are not shown. */
window.SITE = {
  title: 'YazidLab',
  intro: 'Low-Power Edge AI for Biomedical Signals & Systems',
  subline: 'Efficient on-device AI for biosignals, medical imaging, and low-power smart sensing.',
  goatcounter: 'mylabsite1', // visitor statistics: code at goatcounter.com
  announcements: [
    // { date: '2027-01-15', text: 'Week 1 slides are available.' },
  ],
  tools: [
    { id: 'filter-generator', name: 'Filter code generator', text: 'Design IIR and FIR filters on your own or example signals and get matching C and Python code, in floating point or with integers.' },
    { id: 'image-to-c', name: 'Image to C array', text: 'Crop or resize pictures and convert them to .h files for OLED, TFT and LVGL.' },
    { id: 'color-picker', name: 'Color picker', text: 'Pick a color or sample a photo. HEX, RGB, HSL and RGB565.' },
    { id: 'signal-generator', name: 'Biosignal generator', text: 'Synthetic ECG, PPG, EMG, EEG and test waves with adjustable noise.' },
    { id: 'physionet-segments', name: 'PhysioNet segments', text: 'Real ECG, PPG, EEG, EMG and more by label and length, with FFT, as CSV or C array.' },
    { id: 'signal-viewer', name: 'Signal viewer and FFT', text: 'Open a CSV recording, inspect it in time and frequency.' },
    { id: 'serial-plotter', name: 'Serial plotter and logger', text: 'Plot live Arduino or ESP32 data with split plots, a trigger and FFT. Save it as CSV.' },
    { id: 'circuit-calculator', name: 'Circuit calculator', text: 'Divider, RC filter, instrumentation amplifier and ADC resolution, with circuit drawings.' },
    { id: 'number-converter', name: 'Number and register converter', text: "Binary, hex, two's complement, IEEE 754 float and Q format." },
  ],
  hmi: [
    { href: 'hmi-apds9960/', name: 'HMI Experiments', text: 'Touchless interface experiments with an ESP32-C3 and an APDS-9960 sensor.' },
  ],
};
