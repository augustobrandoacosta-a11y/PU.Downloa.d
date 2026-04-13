const freqInput = document.getElementById('freq');
const rateInput = document.getElementById('rate');
const freqVal = document.getElementById('freqVal');
const rateVal = document.getElementById('rateVal');
const downloadBtn = document.getElementById('downloadBtn');

// Update UI displays
freqInput.oninput = () => freqVal.textContent = freqInput.value;
rateInput.oninput = () => rateVal.textContent = rateInput.value;

downloadBtn.onclick = () => {
    const frequency = parseFloat(freqInput.value);
    const pulseRate = parseFloat(rateInput.value) / 1000; // ms to seconds
    const duration = 2.0; 
    const sampleRate = 44100;
    const numSamples = Math.floor(sampleRate * duration);
    
    // 1. Audio Synthesis (Floating Point)
    const samples = new Float32Array(numSamples);
    for (let i = 0; i < numSamples; i++) {
        let t = i / sampleRate;
        // Exponential decay creates that "pulsar" snap
        let envelope = Math.exp(-((t % pulseRate) / (pulseRate * 0.2)));
        samples[i] = Math.sin(2 * Math.PI * frequency * t) * envelope;
    }

    // 2. Prepare MP3 Encoder (Mono, 44.1kHz, 128kbps)
    const mp3encoder = new lamejs.Mp3Encoder(1, sampleRate, 128);
    const mp3Data = [];

    // 3. Convert to Int16 (Required for MP3 encoding)
    const int16Samples = new Int16Array(samples.length);
    for (let i = 0; i < samples.length; i++) {
        let s = Math.max(-1, Math.min(1, samples[i]));
        int16Samples[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }

    // 4. Encode in standardized chunks
    const blockSize = 1152; 
    for (let i = 0; i < int16Samples.length; i += blockSize) {
        const chunk = int16Samples.subarray(i, i + blockSize);
        const mp3buf = mp3encoder.encodeBuffer(chunk);
        if (mp3buf.length > 0) mp3Data.push(mp3buf);
    }

    const finish = mp3encoder.flush();
    if (finish.length > 0) mp3Data.push(finish);

    // 5. Create Blob and Trigger Download
    const blob = new Blob(mp3Data, { type: 'audio/mp3' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pulsar_${frequency}hz.mp3`;
    a.click();
    
    // Cleanup memory
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  <script src="script.js"></script>
};
