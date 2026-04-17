import { Link } from 'react-router-dom';

const features = [
  {
    title: 'SVD Image Compression',
    description: 'Decompose images using Singular Value Decomposition. Explore low-rank approximations and see how mathematical operators compress visual data.',
    icon: '🖼️',
    link: '/compression',
    gradient: 'from-blue-500 to-purple-600',
    formula: 'A = UΣVᵀ',
  },
  {
    title: 'DWT Audio Denoising',
    description: 'Clean noisy audio signals using the Discrete Wavelet Transform. Apply hard thresholding as a projection operator in Hilbert space.',
    icon: '🎵',
    link: '/denoising',
    gradient: 'from-cyan-500 to-emerald-600',
    formula: 'H_λ(x) = x·𝟙(|x|>λ)',
  },
];

const concepts = [
  { title: 'Hilbert Spaces', desc: 'Complete inner product spaces that generalize Euclidean geometry to infinite dimensions.', icon: '∞' },
  { title: 'Compact Operators', desc: 'SVD provides spectral decomposition for compact operators on Hilbert spaces.', icon: 'Σ' },
  { title: 'Orthogonal Projections', desc: 'Wavelet thresholding acts as a projection operator onto sparser subspaces.', icon: 'π' },
  { title: 'Approximation Theory', desc: 'Low-rank matrix approximations minimize Frobenius norm error optimally.', icon: '≈' },
];

export default function Home() {
  return (
    <div className="relative">
      {/* Background orbs */}
      <div className="bg-orb w-96 h-96 bg-blue-600 top-20 -left-48" />
      <div className="bg-orb w-80 h-80 bg-purple-600 top-60 right-0" />

      {/* Hero */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="animate-fade-in-up">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium mb-8 border border-white/10 bg-white/5 text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Applied Functional Analysis
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight">
            <span className="gradient-text">Signal Processing</span>
            <br />
            <span className="text-white">Meets Mathematics</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Explore Hilbert Space theory through hands-on signal processing.
            Compress images with SVD and denoise audio with wavelets — all powered by
            rigorous functional analysis.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link to="/compression" className="btn-primary text-base no-underline">
              Start Exploring →
            </Link>
            <Link to="/about" className="btn-secondary text-base no-underline">
              Learn the Math
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pb-20">
        <div className="grid md:grid-cols-2 gap-6">
          {features.map((f, i) => (
            <Link
              key={f.title}
              to={f.link}
              className="glass-card p-8 group no-underline"
              style={{ animationDelay: `${i * 0.15}s` }}
            >
              <div className="flex items-start justify-between mb-4">
                <span className="text-4xl">{f.icon}</span>
                <span className="px-3 py-1 rounded-full text-xs font-mono bg-white/5 text-slate-400">
                  {f.formula}
                </span>
              </div>
              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">{f.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{f.description}</p>
              <div className="mt-6 flex items-center text-blue-400 text-sm font-medium group-hover:gap-3 gap-2 transition-all">
                Try it now <span>→</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Concepts Grid */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pb-20">
        <h2 className="text-2xl font-bold text-white mb-8 text-center">Mathematical Foundations</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {concepts.map((c) => (
            <div key={c.title} className="glass-card p-6 text-center">
              <div className="w-12 h-12 rounded-xl mx-auto mb-4 flex items-center justify-center text-2xl font-bold text-blue-400 bg-blue-500/10">
                {c.icon}
              </div>
              <h3 className="font-semibold text-white mb-2 text-sm">{c.title}</h3>
              <p className="text-slate-500 text-xs leading-relaxed">{c.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
