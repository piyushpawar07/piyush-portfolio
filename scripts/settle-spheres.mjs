/* global requestAnimationFrame */
// Use the solver's capped time step. A busy browser can miss frames during load.
export const settleSpheres = page => page.evaluate(() => new Promise(resolve => {
  let last, elapsed = 0
  function step(now) {
    if (last !== undefined) elapsed += Math.min(now - last, 50)
    last = now
    if (elapsed >= 1000) resolve()
    else requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}))
