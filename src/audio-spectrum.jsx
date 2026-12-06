import { useEffect, useRef } from 'react';

const spectra = new WeakMap();
const bandCount = 32;

export function prepareSpectrum(audio) {
  if (typeof AudioContext === 'undefined') return;
  try {
    let graph = spectra.get(audio);
    if (!graph) {
      graph = { context: new AudioContext() };
      spectra.set(audio, graph);
    }
    const { context } = graph;
    graph.ready = context.resume().then(() => {
      if (!graph.analyser) {
        const analyser = context.createAnalyser();
        analyser.fftSize = 2048;
        analyser.smoothingTimeConstant = .78;
        const gain = context.createGain();
        analyser.connect(gain).connect(context.destination);
        context.createMediaElementSource(audio).connect(analyser);
        graph.gain = gain;
        graph.analyser = analyser;
      }
      return graph.analyser;
    }).catch(() => undefined);
  } catch { /* The player still works without a spectrum. */ }
}

export function setMusicGain(audio, level, rampSeconds = 0) {
  const graph = spectra.get(audio);
  if (!graph?.gain) return;
  const { currentTime } = graph.context;
  const gain = graph.gain.gain;
  gain.cancelScheduledValues(currentTime);
  gain.setValueAtTime(rampSeconds ? 0 : level, currentTime);
  if (rampSeconds) gain.linearRampToValueAtTime(level, currentTime + rampSeconds);
}

export function disposeSpectrum(audio) {
  const graph = spectra.get(audio);
  if (!graph) return;
  spectra.delete(audio);
  void graph.context.close().catch(() => {});
}

export function AudioSpectrum({ audio, active, compact }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const paint = canvas.getContext('2d');
    if (!paint) return;
    const { width, height } = canvas;
    const bars = new Float32Array(bandCount);
    let frame;
    let mounted = true;

    function draw() {
      paint.clearRect(0, 0, width, height);
      paint.lineCap = 'round';
      paint.strokeStyle = getComputedStyle(canvas).color;
      paint.lineWidth = compact ? 2.4 : 4;
      bars.forEach((level, index) => {
        paint.globalAlpha = .35 + .65 * level;
        paint.beginPath();
        if (compact) {
          const angle = index * 2 * Math.PI / bandCount - Math.PI / 2;
          const radius = 36 + 18 * level;
          paint.moveTo(60 + Math.cos(angle) * 34, 60 + Math.sin(angle) * 34);
          paint.lineTo(60 + Math.cos(angle) * radius, 60 + Math.sin(angle) * radius);
        } else {
          const x = (index + .5) * width / bandCount;
          const half = 3 + level * (height / 2 - 7);
          paint.moveTo(x, height / 2 - half);
          paint.lineTo(x, height / 2 + half);
        }
        paint.stroke();
      });
    }

    draw();
    if (active) spectra.get(audio)?.ready?.then(analyser => {
      if (!mounted || !analyser) return;
      const bins = new Uint8Array(analyser.frequencyBinCount);
      const hzPerBin = analyser.context.sampleRate / analyser.fftSize;
      const bandEdge = i => 55 * (11000 / 55) ** (i / bandCount) / hzPerBin;
      const ranges = Array.from(bars, (_, i) => {
        const start = Math.max(1, Math.floor(bandEdge(i)));
        const end = Math.max(start + 1, Math.ceil(bandEdge(i + 1)));
        return bins.subarray(start, end);
      });
      function sample() {
        analyser.getByteFrequencyData(bins);
        ranges.forEach((band, i) => { bars[i] = Math.max(0, ...band) / 255; });
        draw();
        frame = requestAnimationFrame(sample);
      }
      frame = requestAnimationFrame(sample);
    });
    return () => {
      mounted = false;
      cancelAnimationFrame(frame);
    };
  }, [audio, active, compact]);

  return <canvas ref={canvasRef} className="music-spectrum" width={compact ? 120 : 320} height={compact ? 120 : 96} aria-hidden="true" />;
}
