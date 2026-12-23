import { Fn, materialColor, materialReference, texture, vec4 } from "three/tsl";
import type { Material, Node, Texture } from "three/webgpu";

type UniformType = "float" | "int" | "bool" | "color" | "vec2";

/**
 * Refers to a property of the rendered material as a uniform.
 *
 * The material holds the value, so a material and its clones can share the node.
 */
export const materialUniform = <T extends UniformType>(
  name: string,
  type: T,
): Node<T> => materialReference(name, type) as unknown as Node<T>;

/**
 * Color of the rendered material, multiplied by its `map`.
 *
 * The type of `materialColor` is vec3, but the node is vec4 when `map` is set.
 */
export const baseColor = (): Node<"vec4"> =>
  vec4(materialColor as unknown as Node<"vec4">);

/**
 * Samples a texture property of the rendered material. Returns white when the property is null.
 *
 * The shader build selects the branch. Set `needsUpdate` of the material when the
 * property changes from or to null.
 */
export const materialTexture = (
  name: string,
  uvNode: Node<"vec2">,
): Node<"vec4"> => {
  const getTexture = (material: Material | null) =>
    (material as unknown as Record<string, Texture | null>)[name];

  return Fn((builder: { material: Material }) => {
    const value = getTexture(builder.material);
    if (value == null) return vec4(1.0);
    return texture(value, uvNode).onObjectUpdate(
      ({ material }) => getTexture(material) ?? undefined,
    );
  })() as unknown as Node<"vec4">;
};
