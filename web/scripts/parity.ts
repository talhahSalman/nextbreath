
import { forward, type ModelJSON } from "../src/lib/model";
import rnn from "../src/data/rnn.json";
import lstm from "../src/data/lstm.json";
import fx from "./parity_fixture.json";
for (const [name, m, ref] of [["RNN", rnn, fx.rnn], ["LSTM", lstm, fx.lstm]] as const) {
  const out = forward(m as unknown as ModelJSON, fx.x, fx.tgt);
  const diff = Math.max(...out.map((v, i) => Math.abs(v - (ref as number[])[i])));
  console.log(`${name}: max diff ${diff.toExponential(2)} -> ${diff < 1e-6 ? "PASS" : "FAIL"}`);
}
