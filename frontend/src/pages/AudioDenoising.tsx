import { useState, useCallback, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../store/store';
import {
  setOriginalMetadata,
  setProcessing,
  setDenoisedMetadata,
  setError,
  reset,
} from '../store/denoisingSlice';
import { denoiseAudio } from '../api/denoising';
import LoadingSpinner from '../components/shared/LoadingSpinner';

const WAVELETS = [
  { value: 'haar', label: 'Haar' },
  { value: 'db4', label: 'Daubechies 4' },
  { value: 'db8', label: 'Daubechies 8' },
  { value: 'sym4', label: 'Symlet 4' },
  { value: 'sym8', label: 'Symlet 8' },
  { value: 'coif3', label: 'Coiflet 3' },
];

export default function AudioDenoising() {
  const dispatch = useDispatch();
  const { status, originalMetadata, denoisedMetadata, error } = useSelector(
    (s: RootState) => s.denoising
  );

  const [file, setFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState('');
  const [denoisedUrl, setDenoisedUrl] = useState('');
  const [wavelet, setWavelet] = useState('db4');
  const [threshold, setThreshold] = useState(0.0);
  const [level, setLevel] = useState(3);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Waveform canvases
  const origCanvasRef = useRef<HTMLCanvasElement>(null);
  const denoisedCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    return () => {
      if (originalUrl) URL.revokeObjectURL(originalUrl);
      if (denoisedUrl) URL.revokeObjectURL(denoisedUrl);
    };
  }, [originalUrl, denoisedUrl]);

  const drawWaveform = useCallback((canvas: HTMLCanvasElement, audioUrl: string, color: string) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const audioContext = new AudioContext();
    fetch(audioUrl)
      .then((res) => res.arrayBuffer())
      .then((buf) => audioContext.decodeAudioData(buf))
      .then((audioBuffer) => {
        const data = audioBuffer.getChannelData(0);
        const width = canvas.width;
        const height = canvas.height;
        const step = Math.ceil(data.length / width);

        ctx.clearRect(0, 0, width, height);

        // Background grid
        ctx.strokeStyle = 'rgba(255,255,255,0.03)';
        ctx.lineWidth = 1;
        for (let y = 0; y < height; y += 20) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }

        // Center line
        ctx.strokeStyle = 'rgba(255,255,255,0.1)';
        ctx.beginPath();
        ctx.moveTo(0, height / 2);
        ctx.lineTo(width, height / 2);
        ctx.stroke();

        // Waveform
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        for (let i = 0; i < width; i++) {
          const start = i * step;
          let min = 1.0, max = -1.0;
          for (let j = 0; j < step && start + j < data.length; j++) {
            const val = data[start + j];
            if (val < min) min = val;
            if (val > max) max = val;
          }
          const yMin = ((1 + min) / 2) * height;
          const yMax = ((1 + max) / 2) * height;
          ctx.moveTo(i, yMin);
          ctx.lineTo(i, yMax);
        }
        ctx.stroke();
        audioContext.close();
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (originalUrl && origCanvasRef.current) {
      drawWaveform(origCanvasRef.current, originalUrl, '#3b82f6');
    }
  }, [originalUrl, drawWaveform]);

  useEffect(() => {
    if (denoisedUrl && denoisedCanvasRef.current) {
      drawWaveform(denoisedCanvasRef.current, denoisedUrl, '#10b981');
    }
  }, [denoisedUrl, drawWaveform]);

  const handleFile = useCallback(
    (f: File) => {
      if (!f.type.match(/^audio\/(wav|x-wav|wave|mpeg)$/)) {
        dispatch(setError('Please upload a WAV audio file.'));
        return;
      }
      if (f.size > 5 * 1024 * 1024) {
        dispatch(setError('Audio must be under 5MB.'));
        return;
      }

      const url = URL.createObjectURL(f);
      setOriginalUrl(url);
      setFile(f);
      setDenoisedUrl('');

      // Get duration from audio element
      const audio = new Audio(url);
      audio.onloadedmetadata = () => {
        dispatch(
          setOriginalMetadata({
            filename: f.name,
            duration: Math.round(audio.duration * 100) / 100,
            sampleRate: 44100,
            size: f.size,
          })
        );
      };
    },
    [dispatch]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const f = e.dataTransfer.files[0];
      if (f) handleFile(f);
    },
    [handleFile]
  );

  const handleDenoise = useCallback(async () => {
    if (!file) return;
    dispatch(setProcessing());

    try {
      const result = await denoiseAudio(file, wavelet, threshold, level);

      // Convert base64 to blob
      const binary = atob(result.denoised_audio);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const blob = new Blob([bytes], { type: 'audio/wav' });
      const url = URL.createObjectURL(blob);
      setDenoisedUrl(url);

      dispatch(
        setDenoisedMetadata({
          wavelet: result.wavelet_used,
          level: result.decomposition_level,
          threshold: result.threshold_applied,
          snrImprovement: result.snr_improvement_db,
          coefficientsZeroed: result.coefficients_zeroed_percent,
          processingTime: result.processing_time_ms,
        })
      );
    } catch (err: any) {
      dispatch(setError(err.message || 'Denoising failed'));
    }
  }, [file, wavelet, threshold, level, dispatch]);

  const handleReset = () => {
    if (originalUrl) URL.revokeObjectURL(originalUrl);
    if (denoisedUrl) URL.revokeObjectURL(denoisedUrl);
    setFile(null);
    setOriginalUrl('');
    setDenoisedUrl('');
    setThreshold(0.0);
    dispatch(reset());
  };

  const handleDownload = useCallback(() => {
    if (!denoisedUrl) return;
    const a = document.createElement('a');
    a.href = denoisedUrl;
    const baseName = originalMetadata?.filename?.replace(/\.[^.]+$/, '') || 'audio';
    a.download = `${baseName}_denoised_${denoisedMetadata?.wavelet || wavelet}.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, [denoisedUrl, originalMetadata, denoisedMetadata, wavelet]);

  return (
    <div className="relative max-w-7xl mx-auto px-6 py-10">
      <div className="bg-orb w-72 h-72 bg-cyan-600 -top-20 -right-36" />

      {/* Header */}
      <div className="relative z-10 mb-10 animate-fade-in-up">
        <h1 className="text-3xl md:text-4xl font-extrabold mb-3">
          <span className="gradient-text">DWT Audio Denoising</span>
        </h1>
        <p className="text-slate-400 max-w-2xl">
          Upload a noisy audio signal and apply the Discrete Wavelet Transform to remove
          noise. Hard thresholding zeros out small detail coefficients while preserving the
          signal's structure.
        </p>
      </div>

      <div className="relative z-10 grid lg:grid-cols-3 gap-6">
        {/* Left: Upload & Controls */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          {!file ? (
            <div
              className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
            >
              <div className="text-5xl mb-4 opacity-40">🎵</div>
              <p className="text-slate-300 font-medium mb-1">Drop audio here</p>
              <p className="text-slate-500 text-sm">WAV format, up to 5MB</p>
              <input
                ref={inputRef}
                type="file"
                accept="audio/wav,audio/x-wav,.wav"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFile(f);
                }}
              />
            </div>
          ) : (
            <div className="glass-card p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-white truncate max-w-[180px]">
                  {originalMetadata?.filename}
                </span>
                <button onClick={handleReset} className="text-slate-500 hover:text-red-400 text-sm transition-colors">
                  ✕ Clear
                </button>
              </div>
              <audio src={originalUrl} controls className="w-full mb-3" style={{ height: '36px' }} />
              <div className="grid grid-cols-3 gap-2 text-xs text-slate-400">
                <div>{originalMetadata?.duration}s</div>
                <div>{((originalMetadata?.size || 0) / 1024).toFixed(0)} KB</div>
                <div>{originalMetadata?.sampleRate} Hz</div>
              </div>
            </div>
          )}

          {file && (
            <div className="glass-card p-6 flex flex-col gap-5">
              {/* Wavelet */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Wavelet Family</label>
                <select value={wavelet} onChange={(e) => setWavelet(e.target.value)} className="w-full">
                  {WAVELETS.map((w) => (
                    <option key={w.value} value={w.value}>{w.label}</option>
                  ))}
                </select>
              </div>

              {/* Level */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-slate-300">Decomposition Level</label>
                  <span className="text-sm font-mono text-cyan-400">{level}</span>
                </div>
                <input type="range" min={1} max={8} value={level} onChange={(e) => setLevel(Number(e.target.value))} />
              </div>

              {/* Threshold */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-slate-300">Threshold (λ)</label>
                  <span className="text-sm font-mono text-cyan-400">
                    {threshold === 0 ? 'Auto' : threshold.toFixed(3)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={threshold}
                  onChange={(e) => setThreshold(Number(e.target.value))}
                />
                <p className="text-xs text-slate-600 mt-1">0 = auto-estimate (VisuShrink)</p>
              </div>

              <button
                className="btn-primary w-full text-center"
                onClick={handleDenoise}
                disabled={status === 'processing'}
              >
                {status === 'processing' ? 'Denoising...' : 'Denoise Audio'}
              </button>
            </div>
          )}
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {status === 'processing' && <LoadingSpinner text="Applying wavelet transform..." />}

          {error && (
            <div className="glass-card p-6 border-red-500/30">
              <p className="text-red-400 text-sm">⚠️ {error}</p>
            </div>
          )}

          {status === 'success' && denoisedMetadata && (
            <>
              {/* Metrics */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: 'SNR Gain', value: `${denoisedMetadata.snrImprovement.toFixed(1)} dB`, color: 'text-emerald-400' },
                  { label: 'Zeroed', value: `${denoisedMetadata.coefficientsZeroed.toFixed(1)}%`, color: 'text-purple-400' },
                  { label: 'Threshold', value: denoisedMetadata.threshold.toFixed(4), color: 'text-cyan-400' },
                  { label: 'Time', value: `${denoisedMetadata.processingTime.toFixed(0)} ms`, color: 'text-blue-400' },
                ].map((m) => (
                  <div key={m.label} className="metric-card">
                    <p className="text-xs text-slate-500 mb-1">{m.label}</p>
                    <p className={`text-xl font-bold ${m.color}`}>{m.value}</p>
                  </div>
                ))}
              </div>

              {/* Audio Players */}
              <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-slate-300">Audio Comparison</h3>
                  <button onClick={handleDownload} className="btn-primary text-sm !py-2 !px-4 flex items-center gap-2">
                    <span>⬇</span> Download
                  </button>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-xs text-slate-500 mb-2">Original</p>
                    <audio src={originalUrl} controls className="w-full mb-3" style={{ height: '36px' }} />
                    <canvas ref={origCanvasRef} width={400} height={100} className="w-full rounded-lg bg-black/20" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-2">Denoised ({denoisedMetadata.wavelet})</p>
                    <audio src={denoisedUrl} controls className="w-full mb-3" style={{ height: '36px' }} />
                    <canvas ref={denoisedCanvasRef} width={400} height={100} className="w-full rounded-lg bg-black/20" />
                  </div>
                </div>
              </div>

              {/* Details */}
              <div className="glass-card p-6">
                <h3 className="text-sm font-medium text-slate-300 mb-4">Decomposition Details</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Wavelet</span>
                    <span className="text-white font-mono">{denoisedMetadata.wavelet}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Level</span>
                    <span className="text-white font-mono">{denoisedMetadata.level}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Method</span>
                    <span className="text-white font-mono">Hard Threshold</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Coefficients Zeroed</span>
                    <span className="text-white font-mono">{denoisedMetadata.coefficientsZeroed.toFixed(1)}%</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {status === 'idle' && !file && (
            <div className="glass-card p-12 flex flex-col items-center justify-center text-center">
              <div className="text-6xl mb-4 opacity-20">🎵</div>
              <h3 className="text-lg font-semibold text-slate-400 mb-2">No Audio Loaded</h3>
              <p className="text-sm text-slate-600 max-w-sm">
                Upload a WAV file to explore DWT-based denoising. Choose a wavelet family
                and adjust the threshold to see how noise is separated from signal.
              </p>
            </div>
          )}

          {status === 'idle' && file && !denoisedMetadata && (
            <div className="glass-card p-12 flex flex-col items-center justify-center text-center">
              <div className="text-5xl mb-4 animate-float">⬅️</div>
              <h3 className="text-lg font-semibold text-slate-400 mb-2">Ready to Denoise</h3>
              <p className="text-sm text-slate-600">
                Select a wavelet, set the threshold, then click "Denoise Audio".
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
