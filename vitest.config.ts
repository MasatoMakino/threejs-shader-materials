import { webdriverio } from "@vitest/browser-webdriverio";
import { defineConfig } from "vitest/config";

// The DevContainer sets both to the Debian packages. CI sets only the driver and
// uses the runner's Chrome, which WebdriverIO finds.
const chromeBinary = process.env.CHROME_BIN;
const chromedriverBinary = process.env.CHROMEDRIVER_BIN;

export default defineConfig({
  // Vite reloads the page when it finds a dependency during a test run, and the
  // reload fails the running test.
  optimizeDeps: {
    include: [
      "three",
      "three/tsl",
      "three/webgpu",
      "three/examples/jsm/lines/LineSegmentsGeometry.js",
      "three/examples/jsm/lines/webgpu/LineSegments2.js",
      "three/examples/jsm/tsl/WebGLNodesHandler.js",
    ],
  },
  test: {
    browser: {
      enabled: true,
      headless: true,
      provider: webdriverio({
        capabilities: {
          "goog:chromeOptions": {
            args: [
              // The DevContainer keeps the default seccomp profile, which blocks
              // the user namespaces that the Chromium sandbox needs.
              ...(chromeBinary ? ["--no-sandbox"] : []),
              "--use-gl=angle",
              "--use-angle=swiftshader",
            ],
            ...(chromeBinary && { binary: chromeBinary }),
          },
          ...(chromedriverBinary && {
            "wdio:chromedriverOptions": { binary: chromedriverBinary },
          }),
        },
      }),
      instances: [{ browser: "chrome" }],
    },
    coverage: {
      provider: "istanbul",
      reporter: ["text", "lcov"],
      include: ["src/**/*.ts"],
    },
  },
});
