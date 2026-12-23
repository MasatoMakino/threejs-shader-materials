import { bool, dot, Fn, positionWorld, uniform } from "three/tsl";
import { Vector4, type Material, type WebGLRenderer } from "three";
import type { Node } from "three/webgpu";

/**
 * True for a fragment that the `clippingPlanes` of the material keep.
 *
 * Neither WebGLNodesHandler nor WebGPURenderer applies `clippingPlanes` of a node material.
 */
export const insideClippingPlanes = (): Node<"bool"> =>
  Fn((builder: { material: Material; renderer: unknown }) => {
    const { clippingPlanes, clipIntersection } = builder.material;
    // WebGPURenderer has no localClippingEnabled.
    const isDisabled =
      (builder.renderer as Partial<WebGLRenderer>).localClippingEnabled ===
      false;
    if (isDisabled || !clippingPlanes?.length) return bool(true);

    const isInside = clippingPlanes.map((_, index): Node<"bool"> => {
      const value = new Vector4();
      const plane = uniform(value).onObjectUpdate(({ material }) => {
        const { normal, constant } = material!.clippingPlanes![index];
        return value.set(normal.x, normal.y, normal.z, constant);
      });
      return dot(positionWorld, plane.xyz).add(plane.w).greaterThanEqual(0.0);
    });
    return isInside.reduce((a, b) => (clipIntersection ? a.or(b) : a.and(b)));
  })() as unknown as Node<"bool">;
