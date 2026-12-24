# threejs-shader-materials

[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![npm version](https://img.shields.io/npm/v/@masatomakino/threejs-shader-materials.svg)](https://www.npmjs.com/package/@masatomakino/threejs-shader-materials)
[![buildTest](https://github.com/MasatoMakino/threejs-shader-materials/actions/workflows/buildTest.yml/badge.svg?branch=main)](https://github.com/MasatoMakino/threejs-shader-materials/actions/workflows/buildTest.yml)
[![GitHub repository](https://img.shields.io/badge/GitHub-repository-181717.svg?logo=github)](https://github.com/MasatoMakino/threejs-shader-materials)

> Collection of shader materials for three.js

## Demo

[![ Demo Page ](https://github.com/MasatoMakino/threejs-shader-materials/raw/main/readme/demo.gif)](https://masatomakino.github.io/threejs-shader-materials/demo/)

[Demo page](https://masatomakino.github.io/threejs-shader-materials/demo/)

## Getting Started

### Install

```bash
npm install @masatomakino/threejs-shader-materials --save-dev
```

### Import

threejs-shader-materials is composed of ES6 modules and TypeScript d.ts files.

At first, import classes,

```js
import { HexGridMaterial } from "@masatomakino/threejs-shader-materials";
```

and set material.

```js
const geo = new SphereGeometry(10, 64, 64);
const mat = new HexGridMaterial();
const mesh = new Mesh(geo, mat);
scene.add(mesh);
```

### Renderer

The materials are node materials that are written in TSL (Three.js Shading Language). `WebGPURenderer` renders them without additional setup.

To render them with `WebGLRenderer`, set a `WebGLNodesHandler` on the renderer. It builds GLSL from the TSL nodes.

```js
import { WebGLRenderer } from "three";
import { WebGLNodesHandler } from "three/examples/jsm/tsl/WebGLNodesHandler.js";

const renderer = new WebGLRenderer();
renderer.setNodesHandler(new WebGLNodesHandler());
```

### Thin lines

`AnalyticLineMaterial` draws thin lines without gaps. It computes how much of each pixel the line covers, so the renderer does not need `antialias`. Without `antialias`, the renderer uses less GPU time and memory.

```js
import { AnalyticLineMaterial } from "@masatomakino/threejs-shader-materials";
import { LineSegments2 } from "three/examples/jsm/lines/webgpu/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";

const renderer = new WebGLRenderer({ antialias: false });
renderer.setNodesHandler(new WebGLNodesHandler());

const geo = new LineSegmentsGeometry().fromEdgesGeometry(
  new EdgesGeometry(new BoxGeometry(10, 10, 10)),
);
const mat = new AnalyticLineMaterial({ color: 0xffffff, linewidth: 1 });
scene.add(new LineSegments2(geo, mat));
```

- The unit of `linewidth` is the CSS pixel. The value can be less than 1.
- The edges of meshes stay aliased when `antialias` is `false`.
- The material is transparent and does not write depth. To draw a line behind a transparent mesh, set `renderOrder`.
- The type of `LineSegments2` accepts only `Line2NodeMaterial`. In TypeScript, cast the material.

## License

[MIT licensed](LICENSE).
