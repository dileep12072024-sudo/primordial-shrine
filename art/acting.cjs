// Exposure sheet in seconds. Held poses keep the attention on a single action.
// Wrist position, wrist angle, finger openness and elbow are keyed independently.
const keys = [
 // sec   wrist x/y   angle  curl  elbow x/y   lean  chest  yaw   chin
 [0,      303,800,   -20,   .34,  197,867,     1,     2,   0,    0],
 [.38,    299,811,   -23,   .38,  193,876,     4,     5,   0,    2],
 [1.00,   329,746,   -12,   .18,  206,839,    -8,    -6,   0,    6],
 [1.57,   359,713,    -2,   .03,  223,823,   -10,   -10,   0,    9],
 [1.91,   365,709,     0,    0,   229,819,    -7,    -8,   0,    8],
 [2.46,   365,709,     0,    0,   229,819,    -7,    -8,   0,    8],
 [2.93,   365,716,     0,    0,   230,828,    -4,    -2,   0,    9],
 [3.62,   365,716,     0,    0,   230,828,    -4,    -2,   0,    9],
 [3.89,   360,723,     3,   .08,  227,832,    -3,     1,  .02,  11],
 [4.23,   328,754,    15,   .39,  204,842,     1,     5,  .13,   8],
 [4.78,   271,806,    49,   .68,  190,858,     6,    10,  .40,  -3],
 [5.26,   214,858,    83,   .81,  206,874,     7,     9,  .69, -12],
 [5.76,   187,927,   120,   .73,  218,859,     3,     4,  .91, -22],
 [6.20,   183,978,   138,   .67,  221,851,    -4,    -1, 1,   -28],
 [6.64,   187,972,   134,   .66,  221,853,    -5,     1, 1,   -26],
 [7.50,   187,972,   134,   .66,  221,853,    -5,     1, 1,   -26],
]
const clamp = (n,a=0,b=1) => Math.min(b,Math.max(a,n))
function smooth(t) { t=clamp(t); return t*t*(3-2*t) }
function sample(t) {
  const i=keys.findIndex(k=>k[0]>=t)
  if(i<=0) return (i===0?keys[0]:keys.at(-1)).slice(1)
  const a=keys[i-1], b=keys[i], d=b[0]-a[0], f=(t-a[0])/d
  // Monotonic Hermite in-betweens never overshoot a held contact or a joint limit.
  const slope=(l,c,r,k)=>{
    const x=(c[k]-l[k])/(c[0]-l[0]||1), y=(r[k]-c[k])/(r[0]-c[0]||1)
    return x*y>0 ? 2*x*y/(x+y) : 0
  }
  return a.slice(1).map((v,j)=>{
    const k=j+1, early=slope(keys[Math.max(0,i-2)],a,b,k), late=slope(a,b,keys[Math.min(keys.length-1,i+1)],k)
    return (1-3*f*f+2*f**3)*v+(3*f*f-2*f**3)*b[k]+(f-2*f*f+f**3)*d*early+(f**3-f*f)*d*late
  })
}
module.exports={sample,smooth,clamp}
