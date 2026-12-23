import { abs, float, floor, Fn, fract, Loop, mix, sin, vec2 } from "three/tsl";
import type { Node } from "three/webgpu";

const NUM_OCTAVES = 7;

// <https://www.shadertoy.com/view/4dS3Wd>
// <https://gist.github.com/patriciogonzalezvivo/670c22f3966e662d2f83>
// By Morgan McGuire @morgan3d, http://graphicscodex.com
// Reuse permitted under the BSD license.
const cloudHash = /*@__PURE__*/ Fn(([p]: [Node<"vec2">]) =>
  fract(
    float(1e4)
      .mul(sin(p.x.mul(17.0).add(p.y.mul(0.1))))
      .mul(abs(sin(p.y.mul(13.0).add(p.x))).add(0.1)),
  ),
).setLayout({
  name: "cloudHash",
  type: "float",
  inputs: [{ name: "p", type: "vec2" }],
});

/**
 * Based on Morgan McGuire @morgan3d
 * https://www.shadertoy.com/view/4dS3Wd
 */
const cloudNoise = /*@__PURE__*/ Fn(([position]: [Node<"vec2">]) => {
  const i = floor(position).toVar();
  const f = fract(position).toVar();
  const u = f
    .mul(f)
    .mul(float(3.0).sub(f.mul(2.0)))
    .toVar();

  const a = cloudHash(i).toVar();
  const b = cloudHash(i.add(vec2(1.0, 0.0))).toVar();
  const c = cloudHash(i.add(vec2(0.0, 1.0))).toVar();
  const d = cloudHash(i.add(vec2(1.0, 1.0))).toVar();

  return mix(a, b, u.x)
    .add(c.sub(a).mul(u.y).mul(u.x.oneMinus()))
    .add(d.sub(b).mul(u.x).mul(u.y));
}).setLayout({
  name: "cloudNoise",
  type: "float",
  inputs: [{ name: "position", type: "vec2" }],
});

/**
 * FBM noise of the cloud pattern.
 */
export const cloudFBM = /*@__PURE__*/ Fn(([position]: [Node<"vec2">]) => {
  const p = vec2(position).toVar();
  const value = float(0.0).toVar();
  const amplitude = float(0.5).toVar();
  // Rotate to reduce axial bias
  const cosine = Math.cos(0.5);
  const sine = Math.sin(0.5);

  Loop(NUM_OCTAVES, () => {
    value.addAssign(amplitude.mul(cloudNoise(p)));
    p.assign(
      vec2(
        p.x.mul(cosine).sub(p.y.mul(sine)),
        p.x.mul(sine).add(p.y.mul(cosine)),
      )
        .mul(2.0)
        .add(100.0),
    );
    amplitude.mulAssign(0.5);
  });
  return value;
}).setLayout({
  name: "cloudFBM",
  type: "float",
  inputs: [{ name: "position", type: "vec2" }],
});
