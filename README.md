# PIXELASCIILL-Asset-Workshop
Public browser-based 3D pure-ASCII asset inspector for PIXELASCIILL. Contains the standalone hyper-dense 3D ASCII tree asset only; the main game source remains private.

## Asset
- **`src/hyperTree.ts`**: Standalone 360° pure-ASCII 3D tree (`THREE.Points` + shared 16-glyph 5×7 GPU `DataTexture` atlas, anti-shimmer distance LOD, backlit leaf translucency, and GPU wind sway). Zero external JSON files or polygon meshes required.

### Usage in Game
```ts
import { createHyperTree } from './hyperTree';

const tree = createHyperTree({
  seed: 20261204,    // vary per spawned tree
  scale: 1.0,        // world scale
  windStrength: 1.0, // 0 = static, 1 = gentle breeze
});
scene.add(tree);
```
