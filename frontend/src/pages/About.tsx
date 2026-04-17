export default function About() {
  return (
    <div className="relative max-w-4xl mx-auto px-6 py-10">
      <div className="bg-orb w-72 h-72 bg-purple-600 -top-20 -left-36" />

      <div className="relative z-10 animate-fade-in-up">
        <h1 className="text-3xl md:text-4xl font-extrabold mb-6">
          <span className="gradient-text">Mathematical Foundations</span>
        </h1>

        {/* SVD Section */}
        <section className="glass-card p-8 mb-6">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400 text-sm">Σ</span>
            Singular Value Decomposition (SVD)
          </h2>
          <div className="space-y-4 text-slate-400 text-sm leading-relaxed">
            <p>
              Every real matrix <em>A</em> ∈ ℝ<sup>m×n</sup> admits a factorization <strong>A = UΣV<sup>T</sup></strong> where:
            </p>
            <ul className="list-disc pl-6 space-y-1">
              <li><strong>U</strong> ∈ ℝ<sup>m×m</sup> — orthogonal matrix (left singular vectors)</li>
              <li><strong>Σ</strong> ∈ ℝ<sup>m×n</sup> — diagonal matrix with singular values σ₁ ≥ σ₂ ≥ ... ≥ 0</li>
              <li><strong>V<sup>T</sup></strong> ∈ ℝ<sup>n×n</sup> — orthogonal matrix (right singular vectors)</li>
            </ul>
            <div className="p-4 rounded-lg bg-white/5 font-mono text-center text-base text-white">
              A<sub>k</sub> = U<sub>k</sub> Σ<sub>k</sub> V<sub>k</sub><sup>T</sup> &nbsp; (rank-k approximation)
            </div>
            <p>
              <strong>Eckart–Young–Mirsky Theorem:</strong> The rank-k truncated SVD gives the best rank-k approximation
              in both Frobenius and spectral norms:
            </p>
            <div className="p-4 rounded-lg bg-white/5 font-mono text-center text-sm text-white">
              ‖A − A<sub>k</sub>‖<sub>F</sub> = √(σ<sub>k+1</sub>² + ... + σ<sub>r</sub>²)
            </div>
            <p>
              <strong>Compression ratio:</strong> Instead of storing m×n values, we store k×(m + 1 + n) values. 
              For a 512×512 image with k=50, this is a 10× reduction.
            </p>
          </div>
        </section>

        {/* DWT Section */}
        <section className="glass-card p-8 mb-6">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center text-cyan-400 text-sm">ψ</span>
            Discrete Wavelet Transform (DWT)
          </h2>
          <div className="space-y-4 text-slate-400 text-sm leading-relaxed">
            <p>
              The DWT decomposes a signal into approximation and detail coefficients at multiple scales:
            </p>
            <div className="p-4 rounded-lg bg-white/5 font-mono text-center text-base text-white">
              x → [cA<sub>L</sub>, cD<sub>L</sub>, cD<sub>L-1</sub>, ..., cD<sub>1</sub>]
            </div>
            <p>
              <strong>Denoising via Hard Thresholding:</strong> The operator H<sub>λ</sub> zeros out small coefficients (primarily noise):
            </p>
            <div className="p-4 rounded-lg bg-white/5 font-mono text-center text-base text-white">
              H<sub>λ</sub>(x) = x · 𝟙(|x| {'>'} λ)
            </div>
            <ul className="list-disc pl-6 space-y-1">
              <li><strong>Approximation coefficients (cA)</strong> capture low-frequency content — kept unchanged</li>
              <li><strong>Detail coefficients (cD)</strong> capture high-frequency content — thresholded to remove noise</li>
              <li><strong>Universal threshold (VisuShrink):</strong> λ = σ · √(2 log N), where σ is estimated via MAD</li>
            </ul>
          </div>
        </section>

        {/* Hilbert Space Connection */}
        <section className="glass-card p-8">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400 text-sm">H</span>
            Hilbert Space Theory
          </h2>
          <div className="space-y-4 text-slate-400 text-sm leading-relaxed">
            <p>
              Both SVD and DWT are deeply connected to Hilbert space theory:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong>SVD as Spectral Decomposition:</strong> For a compact operator T on a Hilbert space,
                the SVD gives the spectral decomposition T = Σ σᵢ (·, vᵢ) uᵢ, where
                {'{'}σᵢ{'}'} are singular values and {'{'}uᵢ{'}'}, {'{'}vᵢ{'}'} are orthonormal systems.
              </li>
              <li>
                <strong>Wavelets as Orthonormal Bases:</strong> Wavelet families form orthonormal bases
                for L²(ℝ). The DWT computes inner products with these basis functions.
              </li>
              <li>
                <strong>Thresholding as Projection:</strong> Hard thresholding projects the signal onto
                a subspace spanned by the significant wavelet basis functions.
              </li>
              <li>
                <strong>Best Approximation:</strong> In both cases, we exploit the completeness and
                orthogonality of Hilbert spaces to find optimal finite-dimensional approximations.
              </li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
