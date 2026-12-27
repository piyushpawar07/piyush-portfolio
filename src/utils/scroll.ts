export function clampProgress(value: number) {
  return Math.max(0, Math.min(1, value))
}

// Symmetric target for reversible scroll effects, before spring smoothing.
export function midpointProgress(value: number) {
  return 1 - Math.abs(2 * clampProgress(value) - 1)
}
