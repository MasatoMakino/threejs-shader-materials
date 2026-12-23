import {
  dot,
  float,
  floor,
  Fn,
  fract,
  length,
  min,
  mod,
  sin,
  vec2,
} from "three/tsl";
import type { Node } from "three/webgpu";

const rand2D = /*@__PURE__*/ Fn(
  ([position, cells]: [Node<"vec2">, Node<"vec2">]) => {
    const p = mod(position, cells).toVar();
    return fract(
      sin(vec2(dot(p, vec2(12.9898, 78.233)), dot(p, vec2(26.7, 14.879)))).mul(
        43758.5453,
      ),
    );
  },
).setLayout({
  name: "rand2D",
  type: "vec2",
  inputs: [
    { name: "position", type: "vec2" },
    { name: "cells", type: "vec2" },
  ],
});

/*!
 * Cellular Noise
 *
 * The inherits function is :
 * Author : patriciogv
 * see https://thebookofshaders.com/12/
 * LICENSE : https://github.com/patriciogonzalezvivo/thebookofshaders/issues/235
 */
export const cellularNoise = /*@__PURE__*/ Fn(
  ([position, cells, time]: [Node<"vec2">, Node<"vec2">, Node<"float">]) => {
    const scaled = position.mul(cells).toVar();
    const cell = floor(scaled).toVar();
    const local = fract(scaled).toVar();
    const minDistance = float(1.0).toVar();

    for (let y = -1; y <= 1; y++) {
      for (let x = -1; x <= 1; x++) {
        const neighbor = vec2(x, y);
        const random = rand2D(cell.add(neighbor), cells);
        const point = sin(random.mul(Math.PI * 2).add(time))
          .mul(0.5)
          .add(0.5);
        minDistance.assign(
          min(minDistance, length(neighbor.add(point).sub(local))),
        );
      }
    }
    return minDistance;
  },
).setLayout({
  name: "cellularNoise",
  type: "float",
  inputs: [
    { name: "position", type: "vec2" },
    { name: "cells", type: "vec2" },
    { name: "time", type: "float" },
  ],
});
