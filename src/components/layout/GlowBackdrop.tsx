/**
 * Static soft ambient glows behind glass surfaces.
 * Uses pure CSS radial-gradients (no animated blur filters) so glassmorphism
 * remains crisp and performant even on low-end Android WebViews.
 */
export function GlowBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-canvas"
    >
      {/* Top-left large blush glow (#DDAEAD) */}
      <div
        className="absolute -top-36 -left-32 h-[34rem] w-[34rem] rounded-full"
        style={{
          background: 'radial-gradient(circle, var(--glass-glow-blush) 0%, transparent 68%)',
        }}
      />
      {/* Top-right dusty rose glow (#A65F70) */}
      <div
        className="absolute top-[6%] -right-28 h-[32rem] w-[32rem] rounded-full"
        style={{
          background: 'radial-gradient(circle, var(--glass-glow-rose) 0%, transparent 68%)',
        }}
      />
      {/* Mid-left soft rose accent glow */}
      <div
        className="absolute top-[48%] -left-24 h-[28rem] w-[28rem] rounded-full"
        style={{
          background: 'radial-gradient(circle, var(--glass-glow-rose) 0%, transparent 70%)',
        }}
      />
      {/* Bottom-right soft blush glow (#DDAEAD) */}
      <div
        className="absolute -right-24 -bottom-32 h-[36rem] w-[36rem] rounded-full"
        style={{
          background: 'radial-gradient(circle, var(--glass-glow-blush-soft) 0%, transparent 70%)',
        }}
      />
    </div>
  );
}
