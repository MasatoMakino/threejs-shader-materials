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

## License

[MIT licensed](LICENSE).
