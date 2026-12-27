'use strict';
(() => {
  const fr = (navigator.language || 'en').toLowerCase().startsWith('fr'), $ = (id) => document.getElementById(id);
  const name = decodeURIComponent(location.hash.slice(1)).toLowerCase(), ok = /^[a-z0-9_.]{3,24}$/.test(name);
  document.documentElement.lang = fr ? 'fr' : 'en';
  $('title').textContent = ok ? name : 'ShowMyPet';
  $('body').textContent = !ok ? (fr ? 'Ce lien est incomplet.' : 'This link is incomplete.') : fr ? 'Ouvrez l’app pour demander à voir ses photos, ou cherchez ce pseudo exact dans « Mes proches ».' : 'Open the app to ask to see their photos, or search this exact username in “My people”.';
  $('open').textContent = fr ? 'Ouvrir dans ShowMyPet' : 'Open in ShowMyPet';
  if (ok) $('open').href = `${window.SMP.scheme}://people?add=${encodeURIComponent(name)}`; else $('open').hidden = true;
})();
