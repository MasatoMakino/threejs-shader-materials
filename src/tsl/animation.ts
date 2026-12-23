import { float, length, pow, select, sin } from "three/tsl";
import type { Node } from "three/webgpu";
import { Directions } from "../interfaces.js";
import { materialUniform } from "./materialInput.js";

/**
 * Brightness of the wave at a grid cell.
 */
export const wavyAnimation = (id: Node<"vec2">): Node<"float"> => {
  const direction = materialUniform("direction", "int");
  const distance = select(
    direction.equal(Directions.horizontal),
    id.x,
    select(direction.equal(Directions.radial), length(id), id.y),
  );
  const phase = distance
    .mul(materialUniform("waveFrequency", "float"))
    .sub(materialUniform("time", "float"));

  return select(
    materialUniform("isAnimate", "bool"),
    pow(sin(phase), materialUniform("wavePow", "float")).add(
      materialUniform("raisedBottom", "float"),
    ),
    float(1.0),
  );
};
