# CC0 assets

Code-built shapes are the default look. When an episode wants richer worlds, props or textures, use free CC0 assets.
CC0 means no attribution is required and commercial use is allowed. Only use an asset when its page states CC0.

## Sources
- Poly Haven (polyhaven.com): CC0 models, textures and HDRIs. Reachable from cloud sessions. API:
  `https://api.polyhaven.com/assets?t=models` (or `textures`, `hdris`) lists assets,
  `https://api.polyhaven.com/files/<id>` gives download URLs. Use the 1k or 2k glTF, never 8k.
- Other packs that state CC0 on their own page (for example Quaternius, opengameart.org entries marked CC0).
  kenney.nl refused automated downloads from cloud sessions on 3 Dec 2026, so do not rely on it there.

## Rules
- Files go in `public/assets/<pack-or-asset>/`, with a `LICENSE.txt` next to them: asset name, source URL, licence,
  download date.
- Keep each episode's new assets under about 30 MB. Prefer 1k textures. Do not commit 4k or 8k files.
- Restyle assets to the episode's look (materials, colours, toon or ink pass) so episodes do not look like a stock pack.
- No assets showing real brands, logos, real people or franchise designs.

## Loading in Remotion
three's own loader, no new package:

```ts
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile, delayRender, continueRender } from "remotion";

const handle = delayRender("load crate");
new GLTFLoader().load(staticFile("assets/wooden_crate_01/wooden_crate_01_1k.gltf"), (gltf) => {
  scene.add(gltf.scene);
  continueRender(handle);
});
```

Load once per composition (not per frame). The Shorts Studio worker copies `public/` with the project, so assets
render on the laptop without extra steps.
