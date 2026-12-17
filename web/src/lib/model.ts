export type Layer = { W_ih: number[][]; W_hh: number[][]; b: number[] };
export type ModelJSON = {
  kind: "rnn" | "lstm"; hidden: number; layers: Layer[];
  head_W: number[][]; head_b: number[];
};

const sig = (z: number) => 1 / (1 + Math.exp(-z));

/** x: [56][26] scaled features -> [24] scaled log-PM2.5 (same math as PyTorch) */
export function forward(m: ModelJSON, x: number[][], tgt: number): number[] {
  let seq = x;
  for (const L of m.layers) {
    const H = L.W_hh[0].length;
    const G = L.b.length;
    let h = new Array<number>(H).fill(0);
    let c = new Array<number>(H).fill(0);
    const outs: number[][] = [];
    for (const xt of seq) {
      const z = new Array<number>(G);
      for (let i = 0; i < G; i++) {
        let s = L.b[i];
        const wi = L.W_ih[i], wh = L.W_hh[i];
        for (let j = 0; j < xt.length; j++) s += wi[j] * xt[j];
        for (let j = 0; j < H; j++) s += wh[j] * h[j];
        z[i] = s;
      }
      if (m.kind === "rnn") {
        h = z.map(Math.tanh);
      } else {
        // PyTorch gate order: input, forget, cell, output
        const nh = new Array<number>(H), nc = new Array<number>(H);
        for (let k = 0; k < H; k++) {
          const ig = sig(z[k]), fg = sig(z[H + k]);
          const gg = Math.tanh(z[2 * H + k]), og = sig(z[3 * H + k]);
          nc[k] = fg * c[k] + ig * gg;
          nh[k] = og * Math.tanh(nc[k]);
        }
        h = nh; c = nc;
      }
      outs.push(h);
    }
    seq = outs;
  }
  const last = seq[seq.length - 1];
  const lastTarget = x[x.length - 1][tgt];
  return m.head_W.map((row, i) =>
    row.reduce((s, w, j) => s + w * last[j], m.head_b[i]) + lastTarget);
}
