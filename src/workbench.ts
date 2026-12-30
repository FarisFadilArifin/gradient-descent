import type { Row } from './investigations.ts'

export function contrast(rows: Row[], i: number, j: number) {
  const [a, u, v] = rows[i],
    [b, s, t] = rows[j]
  const gapA = u - v,
    gapB = s - t
  // Subtract in the units of the measurements. Percentages here are
  // percentage points. Drop roundoff only at the resolution of these values.
  const tol = Number.EPSILON * 8 * Math.max(Math.abs(u), Math.abs(v), Math.abs(s), Math.abs(t))
  const clean = (x: number) => (Math.abs(x) <= tol ? 0 : x)
  const order = new Set(
    rows.slice(Math.min(i, j), Math.max(i, j) + 1).map((r) => Math.sign(clean(r[1] - r[2]))),
  )
  return {
    a,
    b,
    u,
    v,
    s,
    t,
    da: clean(s - u),
    db: clean(t - v),
    gapA: clean(gapA),
    gapB: clean(gapB),
    swing: clean(gapB - gapA),
    crosses: order.has(-1) && order.has(1),
    tie: order.has(0),
  }
}

// For curvature lambda, heavy-ball's two characteristic roots have
// product beta. A complex conjugate pair has magnitude sqrt(beta).
export function rootRadius(rate: number, lambda: number, beta: number) {
  const trace = 1 + beta - rate * lambda
  const discriminant = trace * trace - 4 * beta
  return discriminant < 0 ? Math.sqrt(beta) : (Math.abs(trace) + Math.sqrt(discriminant)) / 2
}

// f(x,y) = (k*x*x + y*y)/2. Heavy-ball momentum stores the previous
// displacement. Both runs use exactly one gradient evaluation per step.
export function valley(k: number, rate: number, beta: number, steps: number) {
  let x = 0.8,
    y = 1.8,
    dx = 0,
    dy = 0
  const path = []
  for (let n = 0; n <= steps; n++) {
    const loss = (k * x * x + y * y) / 2
    path.push({ x, y, loss })
    dx = beta * dx - rate * k * x
    dy = beta * dy - rate * y
    x += dx
    y += dy
  }
  return path
}
