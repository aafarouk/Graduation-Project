export default function LoadingSpinner({ text = 'Processing...' }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-12">
      <div className="spinner" />
      <p className="text-sm text-slate-400 animate-pulse">{text}</p>
    </div>
  );
}
