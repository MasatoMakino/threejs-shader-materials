import { Color } from "three";
import { clamp, materialOpacity, select, smoothstep, vec4 } from "three/tsl";
import type { MeshPhongMaterialParameters } from "three/webgpu";
import { GridMaterial } from "../GridMaterial.js";
import { gridMask, gridUV, hexCell, reversible } from "../tsl/grid.js";
import { baseColor, materialUniform } from "../tsl/materialInput.js";

/**
 * 六角形グリッドマテリアル
 */
export class HexDissolveMaterial extends GridMaterial {
  /**
   * ディゾルブの進行度を指定する。
   * 1.0でディゾルブ完了となる。
   */
  progress: number = 0.0;

  /**
   * ディゾルブの開始ずれを指定する。
   * 最後にディゾルブが始まるグリッドが、progressのどの値で開始されるかを意味する。
   * ex)
   * delay = 0.8の時、最後のグリッドはprogress = 0.8 ~ 1.0でディゾルブする。
   */
  delay: number = 0.8;

  // NodeMaterial.copy() copies an "is" property only when it has a setter.
  get isAscending(): boolean {
    return this._isAscending;
  }
  set isAscending(value: boolean) {
    this._isAscending = value;
  }
  private _isAscending: boolean = true;

  /**
   * グリッド線の太さ
   * 0.0で線なし、0.5でグリッド面なしになる。
   */
  gridWeight: number = 0.0;

  gridEmissive: Color = new Color(0x000000);

  /**
   * ディゾルブ中に表示されるグローラインの太さ
   * 数値はグリッド線の太さの倍率、2.0ならグローアウトラインはディゾルブラインの倍の太さになる。
   *
   * 注意 : isReversed = true かつgridEmissiveWeightが2.0以下の場合、グロー線が消えなくなる。
   * 反転させる場合は、2.0以上を指定すること。
   */
  gridEmissiveWeight: number = 2.5;

  constructor(parameters?: MeshPhongMaterialParameters) {
    super(parameters);

    const { edgeDistance, id } = hexCell(gridUV());

    const division = materialUniform("division", "float");
    const delay = materialUniform("delay", "float");
    const startRate = select(
      materialUniform("isAscending", "bool"),
      division.sub(id.y).div(division),
      id.y.div(division),
    );
    const cellProgress = clamp(
      materialUniform("progress", "float")
        .sub(startRate.mul(delay))
        .div(delay.oneMinus()),
      0.0,
      1.0,
    ).toVar();

    const weight = clamp(
      materialUniform("gridWeight", "float")
        .add(cellProgress.div(2.0))
        .add(gridMask(id).oneMinus()),
      0.0,
      1.0,
    ).toVar();
    const margin = clamp(weight.mul(0.33), 0.0, 0.02).toVar();
    const gridLine = smoothstep(weight, weight.add(margin), edgeDistance);

    const emissiveWeight = reversible(
      cellProgress.div(2.0).mul(materialUniform("gridEmissiveWeight", "float")),
    ).toVar();
    const emissive = smoothstep(
      emissiveWeight,
      emissiveWeight.add(margin),
      edgeDistance,
    ).oneMinus();

    const base = baseColor();
    this.colorNode = vec4(
      base.rgb.add(materialUniform("gridEmissive", "color").mul(emissive)),
      base.a,
    );
    this.opacityNode = materialOpacity.mul(reversible(gridLine));
  }
}
