import {
  abs,
  dot,
  float,
  length,
  max,
  mod,
  normalize,
  select,
  uv,
  vec2,
} from "three/tsl";
import type { Node } from "three/webgpu";
import { materialTexture, materialUniform } from "./materialInput.js";

/**
 * UV coordinates in units of grid cells.
 */
export const gridUV = () => {
  const division = materialUniform("division", "float");
  return uv().mul(
    vec2(division.mul(materialUniform("divisionScaleX", "float")), division),
  );
};

/**
 * Position from the cell center, and the cell ID, of a square grid.
 */
export const squareCell = (gridUv: Node<"vec2">) => {
  const local = mod(gridUv, 1.0).sub(0.5).toVar();
  return { local, id: gridUv.sub(local).toVar() };
};

/**
 * Position from the nearest cell center, and the cell ID, of a staggered grid.
 * @param size Period of the cell centers
 */
export const staggeredCell = (gridUv: Node<"vec2">, size: Node<"vec2">) => {
  const half = size.mul(0.5);
  const a = mod(gridUv, size).sub(half).toVar();
  const b = mod(gridUv.sub(half), size).sub(half).toVar();
  const local = select(length(a).lessThan(length(b)), a, b).toVar();
  return { local, id: gridUv.sub(local).toVar() };
};

/**
 * Distance to the cell edge, and the cell ID, of a hexagonal grid.
 *
 * {@link https://qiita.com/edo_m18/items/37d8773a5295bc6aba3d}
 */
export const hexCell = (gridUv: Node<"vec2">) => {
  const size = vec2(1.0, 1.73);
  const { local, id } = staggeredCell(gridUv, size);
  const p = abs(local);
  const edgeDistance = float(0.5).sub(max(dot(p, normalize(size)), p.x));
  return { edgeDistance, id };
};

/**
 * Value of `maskTexture` at a grid cell.
 */
export const gridMask = (id: Node<"vec2">): Node<"float"> => {
  const division = materialUniform("division", "float");
  const maskUV = id.div(
    vec2(division.mul(materialUniform("divisionScaleX", "float")), division),
  );
  return materialTexture("maskTexture", maskUV).g;
};

/**
 * Inverts a value from 0 to 1 when `isReversed` is true.
 */
export const reversible = (value: Node<"float">): Node<"float"> =>
  select(materialUniform("isReversed", "bool"), value.oneMinus(), value);
