// Node ESM resolve hooks that map the browser import map's bare specifiers onto the vendored
// three.js builds, so tests can import the real runtime modules (js/brussels-landmarks.js etc.)
// in Node without a browser. Mirrors the import map in index.html.
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

export async function resolve(specifier, context, next) {
  if (specifier === 'three' || specifier === 'three/webgpu') {
    return { url: pathToFileURL(path.join(root, 'vendor/three/build/three.webgpu.js')).href, shortCircuit: true };
  }
  if (specifier === 'three/tsl') {
    return { url: pathToFileURL(path.join(root, 'vendor/three/build/three.tsl.js')).href, shortCircuit: true };
  }
  if (specifier.startsWith('three/addons/')) {
    return { url: pathToFileURL(path.join(root, 'vendor/three/examples/jsm', specifier.slice('three/addons/'.length))).href, shortCircuit: true };
  }
  return next(specifier, context);
}
