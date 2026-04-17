export default function Footer() {
  return (
    <footer className="border-t border-white/5 mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-sm text-slate-500">
          Applied Functional Analysis · SVD & DWT Signal Processing
        </p>
        <div className="flex items-center gap-4 text-sm text-slate-600">
          <span>NumPy + PyWavelets</span>
          <span className="w-1 h-1 rounded-full bg-slate-700" />
          <span>FastAPI + React</span>
        </div>
      </div>
    </footer>
  );
}
