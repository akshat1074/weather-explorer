/**
 * ThermalRibbon
 *
 * The page's signature element: two slow-drifting gradient blobs - one
 * "warm" (max-temp orange) and one "cool" (min-temp blue) - overlapping
 * behind the hero copy like a temperature spectrum caught mid-motion.
 * Pure CSS, no canvas/JS animation loop, and respects
 * prefers-reduced-motion via the utility in index.css.
 */
export function ThermalRibbon() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
    >
      <div className="absolute -top-24 -left-16 h-[420px] w-[420px] rounded-full bg-thermal-cool/25 blur-[90px] animate-drift" />
      <div className="absolute -bottom-32 -right-10 h-[460px] w-[460px] rounded-full bg-thermal-warm/25 blur-[100px] animate-drift-slow" />
      <div
        className="absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(115deg, transparent 0px, transparent 38px, rgba(237,241,247,0.6) 39px, transparent 40px)",
        }}
      />
      <div className="absolute inset-0 bg-atmosphere-900/40" />
    </div>
  );
}
