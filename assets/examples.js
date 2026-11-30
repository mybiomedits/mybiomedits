/* Segments from PhysioNet (https://physionet.org), Open Data Commons Attribution License v1.0. Samples are in assets/examples/. Made by tests/build_examples.js. */
window.EXAMPLES=[
{"id":"ecg_motion","title":"ECG with electrode motion, 6 dB","db":"nstdb/1.0.0","name":"MIT-BIH Noise Stress Test","rec":"118e06","signal":"MLII","unit":"mV","start":300,"sec":600,"fs":360,"n":216000,"gain":200,"base":1024},
{"id":"muscle","title":"Muscle artifact","db":"nstdb/1.0.0","name":"MIT-BIH Noise Stress Test","rec":"ma","signal":"noise1","unit":"mV","start":0,"sec":600,"fs":360,"n":216000,"gain":200,"base":0},
{"id":"wander","title":"Baseline wander","db":"nstdb/1.0.0","name":"MIT-BIH Noise Stress Test","rec":"bw","signal":"noise1","unit":"mV","start":0,"sec":600,"fs":360,"n":216000,"gain":200,"base":0},
{"id":"ecg_normal","title":"ECG, normal rhythm","db":"mitdb/1.0.0","name":"MIT-BIH Arrhythmia","rec":"100","signal":"MLII","unit":"mV","start":0,"sec":600,"fs":360,"n":216000,"gain":200,"base":1024},
{"id":"ecg_af","title":"ECG, atrial fibrillation","db":"afdb/1.0.0","name":"MIT-BIH Atrial Fibrillation","rec":"07859","signal":"ECG1","unit":"mV","start":18111,"sec":600,"fs":250,"n":150000,"gain":200,"base":0},
{"id":"ecg_pvc","title":"ECG, frequent premature ventricular beats","db":"mitdb/1.0.0","name":"MIT-BIH Arrhythmia","rec":"119","signal":"MLII","unit":"mV","start":0,"sec":600,"fs":360,"n":216000,"gain":200,"base":1024},
{"id":"ecg_1000","title":"ECG, 1000 Hz (maternal chest lead)","db":"nifeadb/1.0.0","name":"Non-Invasive Fetal ECG Arrhythmia","rec":"NR_02","signal":"ECG","unit":"mV","start":0,"sec":600,"fs":1000,"n":600000,"gain":25604.2,"base":-24318},
{"id":"ppg","title":"PPG","db":"mimicdb/1.0.0","name":"MIMIC","rec":"485/","signal":"PLETH","unit":"","start":14400,"sec":600,"fs":125,"n":75000,"gain":2000,"base":0},
{"id":"resp","title":"Respiration","db":"fantasia/1.0.0","name":"Fantasia","rec":"f1y01","signal":"RESP","unit":"","start":600,"sec":600,"fs":250,"n":150000,"gain":2000,"base":0},
{"id":"bp","title":"Arterial blood pressure","db":"slpdb/1.0.0","name":"MIT-BIH Polysomnographic","rec":"slp01a","signal":"BP","unit":"mmHg","start":1350,"sec":600,"fs":250,"n":150000,"gain":4.77778,"base":-477},
{"id":"eeg_awake","title":"EEG, awake","db":"sleep-edfx/1.0.0","name":"Sleep-EDF Expanded","rec":"sleep-cassette/SC4051E0-PSG.edf","signal":"EEG Pz-Oz","unit":"uV","start":19035,"sec":600,"fs":100,"n":60000,"gain":10.527,"base":-6},
{"id":"eeg_deep","title":"EEG, deep sleep","db":"sleep-edfx/1.0.0","name":"Sleep-EDF Expanded","rec":"sleep-cassette/SC4082E0-PSG.edf","signal":"EEG Fpz-Cz","unit":"uV","start":38355,"sec":600,"fs":100,"n":60000,"gain":10.527,"base":78},
{"id":"eeg_seizure","title":"EEG with a seizure","db":"chbmit/1.0.0","name":"CHB-MIT Scalp EEG","rec":"chb01/chb01_03.edf","signal":"FP1-F7","unit":"uV","start":2716,"sec":600,"fs":256,"n":153600,"gain":2.55938,"base":-1},
{"id":"emg","title":"Chin EMG during sleep","db":"capslpdb/1.0.0","name":"CAP Sleep","rec":"n1.edf","signal":"EMG1-EMG2","unit":"uV","start":3600,"sec":600,"fs":256,"n":153600,"gain":32.7625,"base":0},
{"id":"accel","title":"Trunk acceleration, daily activity","db":"ltmm/1.0.0","name":"Long Term Movement Monitoring","rec":"CO001","signal":"v-acceleration","unit":"g","start":13200,"sec":600,"fs":100,"n":60000,"gain":5594.56,"base":120},
{"id":"eda","title":"Skin conductance, stress tasks","db":"noneeg/1.0.0","name":"Non-EEG Stress","rec":"Subject10_AccTempEDA","signal":"EDA","unit":"NU","start":200,"sec":600,"fs":8,"n":4800,"gain":11115,"base":-68901}
];
