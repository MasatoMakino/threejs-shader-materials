import {
  abs,
  float,
  floor,
  Fn,
  fract,
  Loop,
  mix,
  mod,
  sin,
  vec2,
} from "three/tsl";
import type { Node } from "three/webgpu";
import { materialUniform } from "./materialInput.js";

const NUM_OCTAVES = 3;

// Based On Dave_Hoskins
// https://www.shadertoy.com/view/4dlGW2
const tilingHash = /*@__PURE__*/ Fn(
  ([position, hashLoop]: [Node<"vec2">, Node<"float">]) => {
    const p = mod(position, hashLoop).toVar();
    return fract(
      float(1e4)
        .mul(sin(p.x.mul(17.0).add(p.y.mul(0.1))))
        .mul(abs(sin(p.y.mul(13.0).add(p.x))).add(0.1)),
    );
  },
).setLayout({
  name: "tilingHash",
  type: "float",
  inputs: [
    { name: "position", type: "vec2" },
    { name: "hashLoop", type: "float" },
  ],
});

const tilingNoise = /*@__PURE__*/ Fn(
  ([position, hashLoop]: [Node<"vec2">, Node<"float">]) => {
    const scaled = position.mul(hashLoop).toVar();
    const f = fract(scaled).toVar();
    const u = f
      .mul(f)
      .mul(float(3.0).sub(f.mul(2.0)))
      .toVar();
    const p = floor(scaled).toVar();

    const a = tilingHash(p, hashLoop).toVar();
    const b = tilingHash(p.add(vec2(1.0, 0.0)), hashLoop).toVar();
    const c = tilingHash(p.add(vec2(0.0, 1.0)), hashLoop).toVar();
    const d = tilingHash(p.add(vec2(1.0, 1.0)), hashLoop).toVar();

    return mix(a, b, u.x)
      .add(c.sub(a).mul(u.y).mul(u.x.oneMinus()))
      .add(d.sub(b).mul(u.x).mul(u.y));
  },
).setLayout({
  name: "tilingNoise",
  type: "float",
  inputs: [
    { name: "position", type: "vec2" },
    { name: "hashLoop", type: "float" },
  ],
});

const tilingFBMFunction = /*@__PURE__*/ Fn(
  ([position, hashLoop, amp]: [Node<"vec2">, Node<"float">, Node<"float">]) => {
    const p = mod(position, hashLoop).toVar();
    const value = float(0.0).toVar();
    const amplitude = float(amp).toVar();
    const loopSize = float(hashLoop).toVar();

    Loop(NUM_OCTAVES, () => {
      value.addAssign(tilingNoise(p, loopSize).mul(amplitude));
      amplitude.mulAssign(0.5);
      loopSize.mulAssign(2.0);
    });
    return value;
  },
).setLayout({
  name: "tilingFBM",
  type: "float",
  inputs: [
    { name: "position", type: "vec2" },
    { name: "hashLoop", type: "float" },
    { name: "amp", type: "float" },
  ],
});

/**
 * Tileable FBM noise. `hashLoop` and `amp` of the material set the period and the amplitude.
 */
export const tilingFBM = (position: Node<"vec2">): Node<"float"> =>
  tilingFBMFunction(
    position,
    materialUniform("hashLoop", "float"),
    materialUniform("amp", "float"),
  );

/**
 * Offset that distorts the position of tilingFBM over time.
 */
export const tilingFBMWarp = (position: Node<"vec2">): Node<"vec2"> => {
  const time = materialUniform("time", "float");
  return vec2(
    tilingFBM(position.add(vec2(1.7, 9.2)).add(time.mul(0.16))),
    tilingFBM(position.add(vec2(8.3, 2.8)).add(time.mul(0.356))),
  );
};
