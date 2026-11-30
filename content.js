/* EDIT THIS FILE to update the home page. Empty fields and empty lists are not shown. */
window.SITE = {
  title: 'Biomedical & Instrumentation Lab',
  intro: 'Class information, downloads and browser tools for biomedical engineering and electronic instrumentation.',
  announcements: [
    // { date: '2027-01-15', text: 'Week 1 slides are available.' },
  ],
  courses: [
    { name: 'Biomedical Engineering', code: '', schedule: '', room: '', note: '', links: [ /* { text: 'Syllabus', url: 'downloads/syllabus.pdf' } */ ] },
    { name: 'Electronic Instrumentation', code: '', schedule: '', room: '', note: '', links: [] },
  ],
  downloads: [
    { file: 'downloads/ecg_synthetic_250hz.csv', name: 'Synthetic noisy ECG (CSV)', text: '20 s at 250 Hz, 72 bpm, with 50 Hz mains, baseline wander and noise. Computer generated, not patient data.' },
    { file: 'downloads/serial_plotter_demo.ino', name: 'Arduino sketch for the serial plotter', text: 'Samples A0 at 250 Hz and prints one value per line.' },
    { file: 'downloads/serial_logger.py', name: 'Python serial logger', text: 'Saves Arduino readings to CSV. Needs pyserial.' },
  ],
  tools: [
    { id: 'filter-generator', name: 'Filter code generator', text: 'Design IIR and FIR filters and get matching C and Python code.' },
    { id: 'image-to-c', name: 'Image to C array', text: 'Convert pictures to .h files for OLED and TFT displays.' },
    { id: 'color-picker', name: 'Color picker', text: 'Pick a color or sample a photo. HEX, RGB, HSL and RGB565.' },
    { id: 'signal-generator', name: 'Biosignal generator', text: 'Synthetic ECG, PPG, EMG, EEG and test waves with adjustable noise.' },
    { id: 'signal-viewer', name: 'Signal viewer and FFT', text: 'Open a CSV recording, inspect it in time and frequency.' },
    { id: 'serial-plotter', name: 'Serial plotter and logger', text: 'Plot live Arduino or ESP32 data and save it as CSV.' },
    { id: 'circuit-calculator', name: 'Circuit calculator', text: 'Divider, RC filter, instrumentation amplifier and ADC resolution.' },
    { id: 'number-converter', name: 'Number and register converter', text: "Binary, hex, two's complement, IEEE 754 float and Q format." },
  ],
};
