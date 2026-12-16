// Legacy V1 cache-busting shim: if an older cached tab loads V1 main.js, force reload into latest V2.
if (!window.location.search.includes('v=20261119v7')) {
  const sep = window.location.search ? '&' : '?';
  window.location.replace(window.location.pathname + window.location.search + sep + 'v=20261119v7' + window.location.hash);
}
export class SceneParticleStage {}
