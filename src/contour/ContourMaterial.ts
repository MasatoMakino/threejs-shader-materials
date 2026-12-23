import { DoubleSide, TextureLoader, type BufferGeometry } from "three";
import { positionGeometry, vec2, vec4 } from "three/tsl";
import type { MeshPhongMaterialParameters } from "three/webgpu";
import { ShaderPhongMaterial } from "../ShaderPhongMaterial.js";
import { materialTexture, materialUniform } from "../tsl/materialInput.js";

/**
 * テクスチャを等高線状にマップするマテリアル。
 * マッピング以外の機能はMeshPhongMaterialに準じる。
 */
export class ContourMaterial extends ShaderPhongMaterial {
  /**
   * Local height that maps to the top edge of the texture.
   */
  top: number = 1.0;
  /**
   * Local height that maps to the bottom edge of the texture.
   */
  bottom: number = -1.0;

  constructor(parameters?: MeshPhongMaterialParameters) {
    super(parameters);

    if (this.transparent && parameters?.alphaTest == null) {
      this.alphaTest = 0.5;
    }
    this.side = parameters?.side ?? DoubleSide;

    const bottom = materialUniform("bottom", "float");
    const mapY = positionGeometry.y
      .sub(bottom)
      .div(materialUniform("top", "float").sub(bottom));
    this.colorNode = vec4(materialUniform("color", "color"), 1.0).mul(
      materialTexture("map", vec2(0.5, mapY)),
    );
  }

  public loadMap(url: string, geo: BufferGeometry) {
    this.map = new TextureLoader().load(url);
    this.needsUpdate = true;

    geo.computeBoundingBox();
    const box = geo.boundingBox!;
    this.top = box.max.y;
    this.bottom = box.min.y;
  }
}
