import { useState, useCallback, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../store/store';
import {
  setOriginalMetadata,
  setProcessing,
  setCompressedMetadata,
  setError,
  reset,
} from '../store/compressionSlice';
import { compressImage } from '../api/compression';
import LoadingSpinner from '../components/shared/LoadingSpinner';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function ImageCompression() {
  const dispatch = useDispatch();
  const { status, originalMetadata, compressedMetadata, error } = useSelector(
    (s: RootState) => s.compression
  );

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [compressedUrl, setCompressedUrl] = useState<string>('');
  const [k, setK] = useState(50);
  const [colorMode, setColorMode] = useState<'grayscale' | 'rgb'>('grayscale');
  const [maxRank, setMaxRank] = useState(512);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Cleanup object URLs
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      if (compressedUrl) URL.revokeObjectURL(compressedUrl);
    };
  }, [previewUrl, compressedUrl]);

  const handleFile = useCallback(
    (f: File) => {
      // Validate
      if (!f.type.match(/^image\/(png|jpeg)$/)) {
        dispatch(setError('Please upload a PNG or JPEG image.'));
        return;
      }
      if (f.size > 10 * 1024 * 1024) {
        dispatch(setError('Image must be under 10MB.'));
        return;
      }

      // Preview
      const url = URL.createObjectURL(f);
      setPreviewUrl(url);
      setFile(f);
      setCompressedUrl('');

      // Get dimensions
      const img = new Image();
      img.onload = () => {
        const mr = Math.min(img.width, img.height);
        setMaxRank(mr);
        setK(Math.min(50, mr));
        dispatch(
          setOriginalMetadata({
            filename: f.name,
            width: img.width,
            height: img.height,
            size: f.size,
          })
        );
      };
      img.src = url;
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

  const handleCompress = useCallback(async () => {
    if (!file) return;
    abortRef.current?.abort();
    abortRef.current = new AbortController();
    dispatch(setProcessing());

    try {
      const result = await compressImage(file, k, colorMode, abortRef.current.signal);

      // Convert base64 to blob URL
      const binary = atob(result.compressed_image);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const blob = new Blob([bytes], { type: 'image/jpeg' });
      setCompressedUrl(URL.createObjectURL(blob));

      dispatch(
        setCompressedMetadata({
          rank: result.target_rank,
          ratio: result.file_size_ratio,
          psnr: result.psnr_db,
          energyPreserved: result.svd_metadata.energy_preserved_percent,
          processingTime: result.processing_time_ms,
          singularValues: result.svd_metadata.singular_values,
          originalSizeKB: Math.round(result.original_size_bytes / 1024),
          compressedSizeKB: Math.round(result.compressed_size_bytes / 1024),
        })
      );
    } catch (err: any) {
      if (err.name !== 'CanceledError') {
        dispatch(setError(err.message || 'Compression failed'));
      }
    }
  }, [file, k, colorMode, dispatch]);

  const handleReset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (compressedUrl) URL.revokeObjectURL(compressedUrl);
    setFile(null);
    setPreviewUrl('');
    setCompressedUrl('');
    setK(50);
    dispatch(reset());
  };

  const handleDownload = useCallback(() => {
    if (!compressedUrl) return;
    const a = document.createElement('a');
    a.href = compressedUrl;
    const baseName = originalMetadata?.filename?.replace(/\.[^.]+$/, '') || 'image';
    a.download = `${baseName}_rank${compressedMetadata?.rank || k}.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, [compressedUrl, originalMetadata, compressedMetadata, k]);

  const svChartData =
    compressedMetadata?.singularValues.map((v, i) => ({
      index: i + 1,
      value: Math.round(v * 100) / 100,
    })) || [];

  return (
    <div className="relative max-w-7xl mx-auto px-6 py-10">
      <div className="bg-orb w-72 h-72 bg-blue-600 -top-20 -right-36" />

      {/* Header */}
      <div className="relative z-10 mb-10 animate-fade-in-up">
        <h1 className="text-3xl md:text-4xl font-extrabold mb-3">
          <span className="gradient-text">SVD Image Compression</span>
        </h1>
        <p className="text-slate-400 max-w-2xl">
          Upload an image and explore how Singular Value Decomposition creates low-rank
          approximations. Adjust the rank <em>k</em> to control the quality-compression
          tradeoff.
        </p>
      </div>

      <div className="relative z-10 grid lg:grid-cols-3 gap-6">
        {/* Left: Upload & Controls */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          {/* Upload */}
          {!file ? (
            <div
              className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
            >
              <div className="text-5xl mb-4 opacity-40">📁</div>
              <p className="text-slate-300 font-medium mb-1">Drop image here</p>
              <p className="text-slate-500 text-sm">PNG or JPEG, up to 10MB</p>
              <input
                ref={inputRef}
                type="file"
                accept="image/png,image/jpeg"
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
              <img
                src={previewUrl}
                alt="Original"
                className="w-full rounded-lg object-contain max-h-48"
              />
              <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-slate-400">
                <div>{originalMetadata?.width}×{originalMetadata?.height}</div>
                <div>{((originalMetadata?.size || 0) / 1024).toFixed(0)} KB</div>
                <div>Rank ≤ {maxRank}</div>
              </div>
            </div>
          )}

          {/* Controls */}
          {file && (
            <div className="glass-card p-6 flex flex-col gap-5">
              {/* Color Mode */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Color Mode</label>
                <div className="flex gap-3">
                  {(['grayscale', 'rgb'] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => setColorMode(m)}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                        colorMode === m
                          ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                          : 'bg-white/5 text-slate-400 border border-white/5 hover:bg-white/10'
                      }`}
                    >
                      {m === 'grayscale' ? 'Grayscale' : 'RGB'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rank Slider */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-slate-300">
                    Target Rank (k)
                  </label>
                  <span className="text-sm font-mono text-blue-400">
                    k = {k} / {maxRank}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={maxRank}
                  value={k}
                  onChange={(e) => setK(Number(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between mt-1 text-xs text-slate-600">
                  <span>Max Compression</span>
                  <span>Max Quality</span>
                </div>
              </div>

              {/* Compress Button */}
              <button
                className="btn-primary w-full text-center"
                onClick={handleCompress}
                disabled={status === 'processing'}
              >
                {status === 'processing' ? 'Compressing...' : 'Compress Image'}
              </button>
            </div>
          )}
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {status === 'processing' && <LoadingSpinner text="Computing SVD decomposition..." />}

          {error && (
            <div className="glass-card p-6 border-red-500/30">
              <p className="text-red-400 text-sm">⚠️ {error}</p>
            </div>
          )}

          {status === 'success' && compressedMetadata && (
            <>
              {/* Metrics */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {[
                  { label: 'PSNR', value: `${compressedMetadata.psnr.toFixed(1)} dB`, color: 'text-blue-400' },
                  { label: 'File Size', value: `${compressedMetadata.originalSizeKB} → ${compressedMetadata.compressedSizeKB} KB`, color: 'text-pink-400' },
                  { label: 'Ratio', value: `${compressedMetadata.ratio.toFixed(1)}×`, color: 'text-purple-400' },
                  { label: 'Energy', value: `${compressedMetadata.energyPreserved.toFixed(1)}%`, color: 'text-emerald-400' },
                  { label: 'Time', value: `${compressedMetadata.processingTime.toFixed(0)} ms`, color: 'text-cyan-400' },
                ].map((m) => (
                  <div key={m.label} className="metric-card">
                    <p className="text-xs text-slate-500 mb-1">{m.label}</p>
                    <p className={`text-xl font-bold ${m.color}`}>{m.value}</p>
                  </div>
                ))}
              </div>

              {/* Image Comparison */}
              <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-slate-300">Side-by-Side Comparison</h3>
                  <button onClick={handleDownload} className="btn-primary text-sm !py-2 !px-4 flex items-center gap-2">
                    <span>⬇</span> Download
                  </button>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-500 mb-2 text-center">Original (Rank {maxRank})</p>
                    <img src={previewUrl} alt="Original" className="w-full rounded-lg object-contain max-h-72 bg-black/20" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-2 text-center">Compressed (Rank {compressedMetadata.rank})</p>
                    <img src={compressedUrl} alt="Compressed" className="w-full rounded-lg object-contain max-h-72 bg-black/20" />
                  </div>
                </div>
              </div>

              {/* Singular Values Chart */}
              {svChartData.length > 0 && (
                <div className="glass-card p-6">
                  <h3 className="text-sm font-medium text-slate-300 mb-4">
                    Singular Values (Top {svChartData.length})
                  </h3>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={svChartData}>
                        <XAxis dataKey="index" tick={{ fontSize: 10, fill: '#64748b' }} />
                        <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                        <Tooltip
                          contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }}
                          labelStyle={{ color: '#94a3b8' }}
                        />
                        <Bar dataKey="value" fill="url(#svGradient)" radius={[2, 2, 0, 0]} />
                        <defs>
                          <linearGradient id="svGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#3b82f6" />
                            <stop offset="100%" stopColor="#8b5cf6" />
                          </linearGradient>
                        </defs>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Empty state */}
          {status === 'idle' && !file && (
            <div className="glass-card p-12 flex flex-col items-center justify-center text-center">
              <div className="text-6xl mb-4 opacity-20">🖼️</div>
              <h3 className="text-lg font-semibold text-slate-400 mb-2">No Image Loaded</h3>
              <p className="text-sm text-slate-600 max-w-sm">
                Upload a PNG or JPEG image to explore SVD compression. Adjust the rank
                parameter to see how the approximation quality changes.
              </p>
            </div>
          )}

          {status === 'idle' && file && !compressedMetadata && (
            <div className="glass-card p-12 flex flex-col items-center justify-center text-center">
              <div className="text-5xl mb-4 animate-float">⬅️</div>
              <h3 className="text-lg font-semibold text-slate-400 mb-2">Ready to Compress</h3>
              <p className="text-sm text-slate-600">
                Adjust the rank slider and color mode, then click "Compress Image".
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
