import { DoubleSide, type BufferGeometry } from "three";
import {
  attribute,
  cameraNear,
  cameraProjectionMatrix,
  float,
  Fn,
  materialColor,
  materialLineWidth,
  materialOpacity,
  max,
  min,
  mix,
  modelViewMatrix,
  positionGeometry,
  screenCoordinate,
  screenDPR,
  screenSize,
  select,
  varying,
  vec2,
  vec4,
  viewport,
  viewportCoordinate,
  viewportSize,
} from "three/tsl";
import {
  InterpolationSamplingMode,
  InterpolationSamplingType,
  LineBasicNodeMaterial,
  type LineBasicNodeMaterialParameters,
  type Material,
  type Node,
} from "three/webgpu";

// Half diagonal of a pixel, rounded up. The quad must contain every MSAA sample of
// the pixels that the line covers.
const PIXEL_RADIUS = 0.75;

// Clip space points up, but viewportCoordinate points down.
const FLIP_Y = vec2(1, -1);

const isStart = positionGeometry.y.lessThan(0.5);

/**
 * Selects the value of the end point that the vertex belongs to.
 */
const endPointAttribute = (start: string, end: string): Node<"vec3"> =>
  select(
    isStart,
    attribute<"vec3">(start, "vec3"),
    attribute<"vec3">(end, "vec3"),
  );

const toClip = (name: string): Node<"vec4"> =>
  cameraProjectionMatrix.mul(
    modelViewMatrix.mul(vec4(attribute<"vec3">(name, "vec3"), 1)),
  );

/**
 * Moves an end point that is behind the near plane to the near plane.
 */
const trimToNear = (point: Node<"vec4">, other: Node<"vec4">): Node<"vec4"> =>
  mix(
    point,
    other,
    select(
      point.w.lessThan(cameraNear).and(other.w.greaterThan(cameraNear)),
      cameraNear.sub(point.w).div(other.w.sub(point.w)),
      float(0),
    ),
  );

const toPixel = (clip: Node<"vec4">): Node<"vec2"> =>
  clip.xy.div(clip.w).mul(FLIP_Y).add(1).mul(0.5).mul(viewportSize);

/**
 * Pixel center, relative to the upper left corner of the viewport.
 *
 * The viewport of WebGLRenderer starts at the lower left corner of the screen, and
 * viewportCoordinate does not correct it.
 */
const pixelCenter = Fn((builder: { renderer: unknown }) =>
  (builder.renderer as { isWebGLRenderer?: boolean }).isWebGLRenderer
    ? vec2(
        viewportCoordinate.x,
        screenCoordinate.y
          .sub(screenSize.y)
          .add(viewport.y)
          .add(viewportSize.y),
      )
    : viewportCoordinate,
)() as unknown as Node<"vec2">;

const flat = <T extends "float" | "vec2">(node: Node<T>): Node<T> =>
  varying(node).setInterpolation(
    InterpolationSamplingType.FLAT,
    InterpolationSamplingMode.EITHER,
  );

const segmentColor = Fn(
  (builder: { material: Material; geometry: BufferGeometry }) => {
    const hasColor =
      builder.material.vertexColors &&
      builder.geometry.hasAttribute("instanceColorStart");
    if (!hasColor) return materialColor;
    return materialColor.mul(
      varying(endPointAttribute("instanceColorStart", "instanceColorEnd")),
    );
  },
)() as unknown as Node<"vec3">;

/**
 * Line material that computes how much of each pixel the line covers. A thin line does
 * not break, and the renderer does not need `antialias`.
 *
 * Use it with `LineSegments2` and `LineSegmentsGeometry` of three.js. `linewidth` is in
 * CSS pixels, and can be less than 1. The material does not support dashed lines or
 * line widths in world units.
 *
 * The coverage is the alpha of the line, so the material is transparent and does not
 * write depth. To draw a line behind a transparent mesh, set `renderOrder`.
 */
export class AnalyticLineMaterial extends LineBasicNodeMaterial {
  constructor(parameters?: LineBasicNodeMaterialParameters) {
    super();
    this.transparent = true;
    this.depthWrite = false;
    this.side = DoubleSide;
    this.forceSinglePass = true;

    const clipStart = toClip("instanceStart");
    const clipEnd = toClip("instanceEnd");
    const start = trimToNear(clipStart, clipEnd);
    const end = trimToNear(clipEnd, clipStart);
    const startPixel = toPixel(start);
    const segment = toPixel(end).sub(startPixel);
    const segmentLength = max(segment.length(), 1e-4);
    const direction = segment.div(segmentLength);
    const halfWidth = materialLineWidth.mul(screenDPR).mul(0.5);

    const across = positionGeometry.x
      .sign()
      .mul(halfWidth.add(0.5 + PIXEL_RADIUS));
    const along = select(isStart, float(-1), float(1)).mul(1 + PIXEL_RADIUS);
    const offset = vec2(direction.y.negate(), direction.x)
      .mul(across)
      .add(direction.mul(along));
    const endPoint = select(isStart, start, end);
    this.vertexNode = vec4(
      endPoint.xy.add(
        offset.mul(FLIP_Y).div(viewportSize).mul(2).mul(endPoint.w),
      ),
      endPoint.zw,
    );
    // ClippingGroup clips in the vertex stage, by the position of the segment.
    this.positionNode = endPointAttribute("instanceStart", "instanceEnd");

    const lineDirection = flat(direction);
    const fromStart = pixelCenter.sub(flat(startPixel));
    const travel = fromStart.dot(lineDirection);
    const distance = fromStart
      .dot(vec2(lineDirection.y.negate(), lineDirection.x))
      .abs();
    // Overlap of the line with a box that is 1 pixel wide.
    const coverage = min(distance.add(0.5), halfWidth)
      .sub(max(distance.sub(0.5), halfWidth.negate()))
      .clamp();
    const cap = min(travel, flat(segmentLength).sub(travel)).add(1).clamp();

    this.colorNode = segmentColor;
    this.opacityNode = coverage.mul(cap).mul(materialOpacity);

    this.setValues(parameters ?? {});
  }
}
