import {
  attribute,
  cameraProjectionMatrix,
  dot,
  modelViewMatrix,
  normalize,
  positionGeometry,
  select,
  sign,
  vec2,
  vec3,
  vec4,
} from "three/tsl";
import type { LineDashedMaterialParameters, Node } from "three/webgpu";
import { ShaderLineMaterial } from "../ShaderLineMaterial.js";

const toScreen = (position: Node<"vec3">): Node<"vec2"> => {
  const clip = cameraProjectionMatrix
    .mul(modelViewMatrix)
    .mul(vec4(position, 1.0))
    .toVar();
  return clip.xy.div(clip.w);
};

/**
 * Draws only the silhouette edges of a RimEdgesGeometry.
 *
 * https://codepen.io/forerunrun/pen/bGrWaKK?editors=0010
 */
export class RimEdgesMaterial extends ShaderLineMaterial {
  constructor(parameters?: LineDashedMaterialParameters) {
    super(parameters);

    const instPos = attribute<"vec3">("instPos", "vec3");
    const direction = attribute<"vec3">("direction", "vec3");
    const start = positionGeometry.add(instPos);

    const p0 = toScreen(start);
    const p1 = toScreen(start.add(direction)).toVar();
    const segment = p1.sub(p0).toVar();
    const norm = normalize(vec2(segment.y.negate(), segment.x)).toVar();
    const side = (name: string) => {
      const control = attribute<"vec3">(name, "vec3").add(instPos);
      return sign(dot(norm, normalize(toScreen(control).sub(p1))));
    };

    // An edge with its control points on opposite sides is not a silhouette.
    // Both ends collapse to one point, which hides the edge.
    this.positionNode = start.add(
      select(
        side("control0").notEqual(side("control1")),
        direction.mul(attribute<"float">("collapse", "float")),
        vec3(0.0),
      ),
    );
  }
}
