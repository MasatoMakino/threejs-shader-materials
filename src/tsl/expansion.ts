import { normalLocal, positionLocal } from "three/tsl";
import { materialUniform } from "./materialInput.js";

/**
 * Moves the vertex along its normal by `expansionStrength`.
 */
export const expandedPosition = () =>
  positionLocal.add(
    normalLocal.mul(materialUniform("expansionStrength", "float")),
  );
