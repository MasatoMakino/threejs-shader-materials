import {
  RAFTicker,
  type RAFTickerEventContext,
} from "@masatomakino/raf-ticker";
import type { MeshPhongMaterialParameters } from "three/webgpu";
import type { IAnimatable } from "./interfaces.js";
import { ShaderPhongMaterial } from "./ShaderPhongMaterial.js";

/**
 * Base class of the Phong materials that animate over time.
 */
export abstract class AnimatedPhongMaterial
  extends ShaderPhongMaterial
  implements IAnimatable
{
  /**
   * Elapsed time that the shader reads.
   */
  time: number = 0.0;

  /**
   * アニメーションの速度
   * 0.5にすると1の半分の速度になる。
   * マイナスを指定すると、進行方向が反転する。
   */
  speed: number = -0.5;

  constructor(parameters?: MeshPhongMaterialParameters) {
    super(parameters);
    this.isAnimate = true;
  }

  addTime(delta: number): void {
    this.time += delta * this.speed;
  }

  /**
   * アニメーションを行うか否か。
   */
  get isAnimate(): boolean {
    return this._isAnimate;
  }
  set isAnimate(value: boolean) {
    if (value === this._isAnimate) return;
    this._isAnimate = value;
    if (value) {
      RAFTicker.on("onBeforeTick", this._animationListener);
    } else {
      RAFTicker.off("onBeforeTick", this._animationListener);
    }
  }
  private _isAnimate: boolean = false;

  // The "_" prefix keeps NodeMaterial.copy() from copying the listener. A clone
  // with a copied listener would advance the time of its source.
  private _animationListener = (e: RAFTickerEventContext) => {
    this.addTime(e.delta / 1000);
  };
}
