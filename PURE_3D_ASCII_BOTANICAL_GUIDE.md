# PIXELASCIILL — 100% Pure 3D ASCII Botanical Tree Architecture Guide

Reference blueprint for building ultra-dense, hyper-realistic **100% Pure 3D ASCII** botanical assets in the **Asset Workshop** (`lord-money/PIXELASCIILL-Asset-Workshop`) and porting them 1:1 into the native Android C++17 / GLES3 engine (`lord-money/PIXELASCIILL`).

This standard was established and validated on **Flora #1: English Oak (*Quercus robur*)** (Workshop commit `492594c` / Main Game commit `c31c9de`). Every future tree, shrub, or plant asset (Silver Birch, Weeping Willow, etc.) must follow this exact pipeline.

---

## 1. Core Visual & Architectural Motto
* **Zero Polygon Meshes on Trees:** Every buttress root, bark fissure, gnarled bough, twig, leaf spray, bud, flower, and fruit is composed of tightly packed 3D ASCII characters rendered via `gl.POINTS` (`glDrawArrays(GL_POINTS, ...)`).
* **Shared 16-Glyph Botanical ASCII Atlas:** Both the Workshop and the main game's `asciiAtlas_` (`native/engine/include/pixelasciill/hyper_tree.hpp`) use the exact same 16 glyphs in the exact same index order:
  ```
  Index:  0   1   2   3   4   5   6   7   8   9  10  11  12  13  14  15
  Glyph:  @   #   W   M   %   &   H   |   *   +   ~   :   I   N   v   ^
  ```
  * **Bark fissures & ridges:** `|` (deep vertical crack), `#`, `M`, `H`, `@` (sunlit ridge), `~` / `+` (horizontal boughs), `%` / `&` (base moss).
  * **Dense interior foliage:** `@`, `#`, `W`, `M`, `%`, `&`, `H`.
  * **Airy outer foliage tips:** `&`, `*`, `+`, `~`, `v`, `^`.
  * **Botanical organs:** `|` / `:` (peduncle stalks), `^` (acorn cupule caps), `@` (acorn nuts / terminal buds), `*` / `:` (drooping flower catkins).

---

## 2. Exact VBO Memory Layout (15 Floats = 60 Bytes Stride)
Never deviate from this interleaved layout, and **always verify** `data.length === pointCount * 15` (TypeScript) and `static_assert(sizeof(PointStruct) == 60)` (C++17).

| Location | Attribute | Type | Offset (bytes) | Contents |
| :--- | :--- | :--- | :---: | :--- |
| `0` | `aPos` | `vec3` | `0` | Local 3D position `(x, y, z)` |
| `1` | `aNormal` | `vec3` | `12` | Sculpted outward surface normal `(nx, ny, nz)` |
| `2` | `aColor` | `vec3` | `24` | Base linear botanical albedo `(r, g, b)` |
| `3` | `aAttr` | `vec4` | `36` | `x = kind`, `y = glyphId (0..15)`, `z = worldSize (m)`, `w = flex (0..1)` |
| `4` | `aLife` | `vec2` | `52` | `x = phenoSeed (0..1)`, `y = variant (0..1)` |

**`kind` Material IDs:**
* `0.0` — **Solid Wood / Bark** (roots, trunk, boughs, twigs)
* `1.0` — **Foliage / Leaves**
* `2.0` — **Fruit / Seed** (e.g., paired pedunculate acorns: `variant < 0.25` stalk, `< 0.65` cupule, `>= 0.65` nut)
* `3.0` — **Flower / Catkin** (e.g., drooping multi-bead spring male catkins)
* `4.0` — **Terminal Winter / Spring Buds** (clustered ovoid buds at twig tips)

---

## 3. Fragment Shader Rule: Solid Bark vs. Natural Sky Gaps
This is the single most important rule for macro-zoom realism:

* **Solid Organs (`kind == 0` Bark, `kind == 2` Fruit, `kind == 4` Buds):**
  * **NEVER discard the cell background.** Render an opaque dark-crevice cell backing (`vColor * 0.36`) underneath crisp high-contrast ASCII strokes (`vColor * 1.24`), clipped only to a soft circle (`dot(c, c) > 0.42`).
  * Allow a higher `gl_PointSize` ceiling (`maxPx = 68.0`) on bark so zooming straight into `Bark Close` stays 100% solid and opaque—sky or grass must never bleed through the trunk.
* **Airy Organs (`kind == 1` Leaves, `kind == 3` Catkins):**
  * Discard pixels outside the glyph ink (`if (ink < 0.36) discard;`) with `maxPx = 38.0`.
  * Genuine gaps between boughs and outer foliage naturally reveal the sky dome behind the tree.
* **Anti-Shimmer Distance LOD:**
  * When `vPointSize >= 2.6 px`: sample the crisp ASCII glyph from `uAtlas`.
  * When `vPointSize < 2.6 px`: render a clean circular micro-dot (`dot(c, c) > 0.32`) so distant forest trees never sparkle or thin out.

---

## 4. Botanical Generation Rules (Act as Nature)
For every tree species, research and build all real-world botanical traits:

1. **Deterministic Genome & 4 Growth Ages (`Sapling`, `Young`, `Mature`, `Ancient`):**
   * Use Mulberry32 seeded PRNG (`createRng(seed)`) so TS Workshop and C++17 engine produce identical organic variety.
   * **Age-Accurate Bark:** Young trees start with smoother, lighter bark (`ageFissure = 0.28..0.55`); Mature/Ancient trees split into deep vertical fissures, horizontal cross-cracks, and rugged plates (`ageFissure = 0.95..1.15`). Keep moss strictly confined to the lowest ground-contact root collar (`y < 0.85 m`).
2. **Sculptural Skeleton (Never a Tumbleweed Bush or Vertical Broomstick):**
   * Embed flared buttress roots inside the lower trunk core (`(0, startY, 0)`).
   * Embed every child limb inside its parent centerline with a `1.16x` flared collar.
   * Keep main boughs thick, gnarled, and species-accurate (e.g., English Oak alternates wide horizontal lower limbs `14°-28°` with ascending shoulders `30°-44°` and dome leaders `57°-76°`; ~100–160 sculptural branches total, not 1,500 thin sticks).
   * Pack wood spines tightly (`stepL = 0.068–0.082 m`, `stepC = 0.072–0.088 m`, `around = 8..54` with half-step ring stagger) so bare winter branches read as continuous solid limbs.
3. **Structured Foliage Sprays (Not Uniform Fuzz Balls):**
   * Anchor foliage on outer Order 2 and Order 3 shoots.
   * Break each shoot into **5 golden-angle (`2.39996 rad`) cauliflower sub-clusters**, and build each cluster from radiating **8-glyph leaf sprays** shaped to the species' actual leaf contour (e.g., obovate lobed profile for *Quercus robur*).
   * Color with a 3-tone natural ramp: deep forest interior shadow → rich mid-tone body → sunlit outer tips, plus species-accurate underside tint (`ny < -0.22`, e.g., pale blue-green glaucous underside on English Oak).
4. **Full Biological Lifecycle (Zero Fake Popping or Disappearing):**
   * **Spring Buds & Flowers:** Terminal buds swell in early Spring; flowers/catkins grow out (`0.02..0.11`), sway in wind, pollinate, and detach under gravity (`> 0.18`).
   * **Gradual Spring Budburst:** Each leaf scales smoothly from `0.0` at its own staggered `budStart` (`smoothstep(budStart, budStart + 0.16, uSeason)`), shifting from tender spring green to mature summer color.
   * **Summer → Autumn Fruit:** Fruits/acorns grow from tiny buds (`0.22..0.42`), ripen (`0.50..0.64`), and drop under gravity (`> 0.63`).
   * **Patchy Autumn & Genuine Gravity Leaf Fall:** Use spatial clump noise so clumps turn patchily (olive → gold → russet → oak-brown). Each leaf detaches at `detachTime = 0.60 + (1.0 - pSeed) * 0.17` (~4% marcescent cling through winter), tumbles/spirals down with gravity + wind drift (`0.5 * 520 * t^2 + 140 * t`), and **lands on the ground** (`targetGroundY`) before decomposing in late Winter (`0.90..0.99`).

---

## 5. Porting Checklist (Workshop → Main Game `PIXELASCIILL`)
1. Port generator 1:1 into `native/engine/include/pixelasciill/living_<species>.hpp` with `static_assert(sizeof(PointStruct) == 60)` and compile-test locally with `g++ -std=c++17 -O2 -Wall -Wextra -Wpedantic -Werror`.
2. **Shuffle the final point vector** (deterministic Fisher-Yates) in C++ so distance-adaptive LOD (`100%` `< 22 m`, `45%` + `1.32x` size at `22–44 m`, `18%` + `1.75x` size `> 44 m`) thins the entire tree uniformly at locked 60 FPS on Android.
3. Generate **4 unique DNA variants** (`Young`, `Mature A`, `Mature B`, `Ancient`) on the background worker thread during loading and assign deterministically per world grid cell.
4. Bind the main game's existing `asciiAtlas_` (`kHyperTreeGlyphCount = 16`), sync `uSeason = fmod(sky.seasonPhase * 0.25, 1.0)`, `uWind`, `uWet`, `uSnow`, valley mist, and horizon fog.
5. Verify all GLSL shader pairs and uniform names statically before committing, then verify the GitHub Actions **Android native APK** build passes cleanly.

---

## 6. Critical Pitfalls to Never Repeat
* **VBO Stride Mismatch:** Pushing 15 floats while setting stride to 13 scrambles positions/colors into rainbow ribbons. Always assert exact integer `pointCount` and `sizeof == 60`.
* **See-Through Bark on Zoom:** Discarding glyph background pixels on bark makes the trunk transparent when zoomed in. Always keep bark/acorns/buds opaque.
* **Depth Mask Clear Bug:** Always call `gl.depthMask(true)` before `gl.clear(GL_DEPTH_BUFFER_BIT)` or geometry vanishes on camera orbit.
* **GitHub Pages Auto-Deploy Lag:** After pushing to `PIXELASCIILL-Asset-Workshop`, verify a new workflow run triggered for the exact commit SHA; if skipped, trigger `workflow_dispatch` on `pages.yml`.
