// First beat locks the camera. Opposing fingertips close before the camera reveals the head.
export const contactEnd = 0.42
export function contactFrame(position: number) {
  const t = Math.min(1, Math.max(0,position/contactEnd))
  const closure=t*t*(3-2*t)
  return { opening:1-closure, reveal:Math.max(0,(position-contactEnd)/(1-contactEnd)), contact:Math.exp(-((position-.415)**2)/.0016) }
}
