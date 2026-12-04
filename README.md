# PIXELASCIILL-Asset-Workshop
Public browser-based 3D voxel asset inspector for PIXELASCIILL. Contains standalone asset previews and shared asset data only; the main game source remains private.

## Assets
- `photo-tree` (default): 3D hyper-dense ASCII tree built from a reference photo. Data: `public/assets/trees/photo-tree.json` (palette-indexed RLE grid); `src/photoTree.ts` extrudes it into ~166k voxels at load time.
- `photo-oak`: earlier oak asset. Open with `?asset=photo-oak`.
