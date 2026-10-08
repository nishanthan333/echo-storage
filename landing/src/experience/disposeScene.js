// Free the GPU memory a three.js scene holds. renderer.dispose() alone leaves every geometry, material and
// texture allocated, so switching building models would leak a full model's worth each time.
export function disposeScene(scene) {
  const done = new Set();
  const free = thing => {
    if (!thing || done.has(thing) || typeof thing.dispose !== 'function') return;
    done.add(thing);
    thing.dispose();
  };
  scene.traverse(obj => {
    free(obj.geometry);
    for (const mat of [].concat(obj.material ?? [])) {
      // Textures hang off material properties (map, normalMap, envMap…)
      for (const value of Object.values(mat)) if (value?.isTexture) free(value);
      free(mat);
    }
  });
}
