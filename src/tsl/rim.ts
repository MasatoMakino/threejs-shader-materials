import {
  dot,
  Fn,
  max,
  normalViewGeometry,
  positionViewDirection,
  pow,
  vec4,
} from "three/tsl";
import { BackSide, type Material, type Node } from "three/webgpu";
import { baseColor, materialUniform } from "./materialInput.js";

// The normal is not flipped on the back faces of DoubleSide, so a back face glows
// as strongly as a rim.
const surfaceNormal = Fn((builder: { material: Material }) =>
  builder.material.side === BackSide
    ? normalViewGeometry.negate()
    : normalViewGeometry,
);

/**
 * 1 where the surface faces the viewer, 0 at a rim.
 */
export const facingRatio = (): Node<"float"> =>
  max(
    0.0,
    dot(surfaceNormal() as unknown as Node<"vec3">, positionViewDirection),
  );

/**
 * Strength of the glow at a rim.
 */
export const rimGlow = (facing: Node<"float">): Node<"float"> =>
  pow(facing.oneMinus(), materialUniform("rimPow", "float")).mul(
    materialUniform("rimStrength", "float"),
  );

/**
 * Color of the material plus the rim glow and the inside glow.
 */
export const rimEffectColor = (): Node<"vec4"> => {
  const facing = facingRatio().toVar();
  const insideGlow = pow(facing, materialUniform("insidePow", "float")).mul(
    materialUniform("insideStrength", "float"),
  );
  const base = baseColor();
  return vec4(
    base.rgb
      .add(materialUniform("rimColor", "color").mul(rimGlow(facing)))
      .add(materialUniform("insideColor", "color").mul(insideGlow)),
    base.a,
  );
};
