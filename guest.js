'use strict';
(() => {
  const T = {
    en: {
      title: (p, n) => `${n} is looking after ${p}`, days: (a, b) => `From ${a} to ${b}`, notes: 'Instructions', none: 'No instructions.', send: 'Send a photo', note: 'Note (optional)', who: 'Who is in the photo?',
      take: 'Take a photo', choose: 'Choose photos', loading: 'Loading', invalid: 'This link is no longer valid. Ask the owner for a new one.', missing: 'This link is incomplete. Open it again from the message you received.',
      offline: 'No connection. Check your network.', again: 'Try again', prep: 'Preparing', sending: 'Sending', sent: 'Sent', failed: 'Not sent', bad: 'This file is not a photo we can read.', big: 'This photo is too large.', limit: 'Too many photos at once. Wait a few minutes.',
      done: (n) => (n === 1 ? 'Photo sent. The owner has it.' : `${n} photos sent. The owner has them.`), left: (n) => (n === 1 ? '1 photo being sent. Keep this page open.' : `${n} photos being sent. Keep this page open.`), problem: (n) => (n === 1 ? '1 photo was not sent.' : `${n} photos were not sent.`),
      app: 'Do you have the app? You get photo reminders during the stay.', open: 'Open in ShowMyPet', noapp: 'The app is not installed on this device. You can keep sending photos from this page.',
      privacy: 'Your photos go to the owner only. Location data is removed before sending.', waiting: 'Waiting for the connection',
    },
    fr: {
      title: (p, n) => `${n} garde ${p}`, days: (a, b) => `Du ${a} au ${b}`, notes: 'Consignes', none: 'Pas de consignes.', send: 'Envoyer une photo', note: 'Note (facultatif)', who: 'Qui est sur la photo ?',
      take: 'Prendre une photo', choose: 'Choisir des photos', loading: 'Chargement', invalid: 'Ce lien n’est plus valable. Demandez-en un nouveau au propriétaire.', missing: 'Ce lien est incomplet. Rouvrez-le depuis le message reçu.',
      offline: 'Pas de connexion. Vérifiez le réseau.', again: 'Réessayer', prep: 'Préparation', sending: 'Envoi', sent: 'Envoyée', failed: 'Non envoyée', bad: 'Ce fichier n’est pas une photo lisible.', big: 'Cette photo est trop lourde.', limit: 'Trop de photos d’un coup. Attendez quelques minutes.',
      done: (n) => (n === 1 ? 'Photo envoyée. Le propriétaire l’a reçue.' : `${n} photos envoyées. Le propriétaire les a reçues.`), left: (n) => (n === 1 ? '1 photo en cours d’envoi. Gardez cette page ouverte.' : `${n} photos en cours d’envoi. Gardez cette page ouverte.`), problem: (n) => (n === 1 ? '1 photo n’est pas partie.' : `${n} photos ne sont pas parties.`),
      app: 'Vous avez l’app ? Elle vous rappelle de prendre des photos pendant la garde.', open: 'Ouvrir dans ShowMyPet', noapp: 'L’app n’est pas installée sur cet appareil. Vous pouvez continuer à envoyer des photos depuis cette page.',
      privacy: 'Vos photos ne vont qu’au propriétaire. La localisation est retirée avant l’envoi.', waiting: 'En attente du réseau',
    },
  };
  const lang = (navigator.language || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en', t = T[lang];
  const $ = (id) => document.getElementById(id), cfg = window.SMP, endpoint = `${cfg.url}/functions/v1/guest`;
  document.documentElement.lang = lang;
  const token = decodeURIComponent(location.hash.slice(1));
  const day = (s) => new Date(`${s}T12:00:00`).toLocaleDateString(lang, { day: 'numeric', month: 'long' });
  const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} ${lang === 'fr' ? 'et' : 'and'} ${a[a.length - 1]}`);
  let info = null;

  function show(message, retry) {
    $('page').hidden = true; $('state').hidden = false; $('message').textContent = message;
    $('again').hidden = !retry; $('again').textContent = t.again;
  }
  async function load() {
    if (!/^[A-Za-z0-9_-]{43}$/.test(token)) { show(t.missing); return; }
    show(t.loading);
    try {
      const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: cfg.key }, body: JSON.stringify({ token }) });
      if (r.status === 410) { show(t.invalid); return; }
      if (r.status === 429) { show(t.limit, true); return; }
      if (!r.ok) throw new Error('server');
      info = await r.json();
      render();
    } catch { show(t.offline, true); }
  }
  function render() {
    const names = info.pets.map((p) => p.name);
    document.title = `${list(names)} · ShowMyPet`;
    $('title').textContent = t.title(list(names), info.sitter);
    $('dates').textContent = t.days(day(info.starts_on), day(info.ends_on));
    $('pets').replaceChildren(...info.pets.map((p) => {
      const f = document.createElement('figure'), cap = document.createElement('figcaption');
      cap.textContent = p.name;
      if (p.photo) { const i = document.createElement('img'); i.src = cfg.url + p.photo; i.alt = p.name; i.decoding = 'async'; f.append(i); }
      f.append(cap);
      return f;
    }));
    $('notes-title').textContent = t.notes; $('instructions').textContent = info.instructions || t.none;
    $('send-title').textContent = t.send; $('note-label').textContent = t.note; $('take').textContent = t.take; $('choose').textContent = t.choose; $('privacy').textContent = t.privacy;
    $('take').hidden = !matchMedia('(pointer: coarse)').matches;
    $('choose').classList.toggle('primary', $('take').hidden);
    if (info.pets.length > 1) {
      $('who').hidden = false; $('who-label').textContent = t.who;
      for (const p of info.pets) {
        const l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span');
        i.type = 'checkbox'; i.value = p.id; i.checked = true; s.textContent = p.name; l.append(i, s); $('who').append(l);
      }
    }
    if (/Android/i.test(navigator.userAgent)) {
      $('app-link').hidden = false; $('app-text').textContent = t.app; $('open-app').textContent = t.open; $('app-missing').textContent = t.noapp;
      $('open-app').href = `${cfg.scheme}://sitter?t=${token}`;
      $('open-app').addEventListener('click', () => setTimeout(() => { if (document.visibilityState === 'visible') $('app-missing').hidden = false; }, 1800));
    }
    $('state').hidden = true; $('page').hidden = false;
  }

  // ── Envoi : une photo à la fois, dans l'ordre. Le même identifiant sert à chaque nouvel essai : aucun doublon.
  const items = [];
  let busy = false, sent = 0;
  function status() {
    const bad = items.filter((i) => i.state === 'failed').length, left = items.filter((i) => i.state !== 'failed' && i.state !== 'sent').length;
    $('status').className = `small${bad && !left ? ' error' : ''}`;
    $('status').textContent = left ? (navigator.onLine ? t.left(left) : `${t.waiting}. ${t.left(left)}`) : bad ? t.problem(bad) : sent ? t.done(sent) : '';
  }
  function paint(i, text, error) {
    i.label.textContent = text; i.label.className = error ? 'error' : 'second';
    i.retry.hidden = i.state !== 'failed' || i.final; i.bar.hidden = i.state !== 'sending';
    status();
  }
  function add(files) {
    const pets = [...document.querySelectorAll('#who input:checked')].map((x) => x.value), note = $('note').value.trim();
    // Les fichiers illisibles d’un essai précédent disparaissent, pour ne pas laisser un message d’erreur périmé.
    if (files.length) for (const old of items.filter((i) => i.final)) { old.label.parentElement.remove(); items.splice(items.indexOf(old), 1); }
    for (const file of files) {
      const li = document.createElement('li'), img = document.createElement('img'), bar = document.createElement('div'), fill = document.createElement('i'), label = document.createElement('p'), retry = document.createElement('button');
      img.alt = ''; bar.className = 'bar'; bar.append(fill); retry.textContent = t.again; retry.type = 'button';
      const item = { id: crypto.randomUUID(), file, note, pets, state: 'waiting', img, bar, fill, label, retry, tries: 0, final: false };
      retry.addEventListener('click', () => { item.state = 'waiting'; item.tries = 0; paint(item, t.prep); run(); });
      li.append(img, bar, label, retry); $('sheet').prepend(li); items.push(item); paint(item, t.prep);
    }
    if (files.length) { $('note').value = ''; run(); }
  }
  function upload(item) {
    return new Promise((resolve, reject) => {
      const f = new FormData(), x = new XMLHttpRequest();
      f.set('token', token);
      f.set('meta', JSON.stringify({ id: item.id, taken_at: item.ready.date.toISOString(), note: item.note, pet_ids: item.pets }));
      f.set('full', item.ready.full, 'full.jpg'); f.set('thumb', item.ready.thumb, 'thumb.jpg');
      x.open('POST', endpoint); x.setRequestHeader('apikey', cfg.key); x.timeout = 120000;
      x.upload.onprogress = (e) => { if (e.lengthComputable) item.fill.style.width = `${Math.round((e.loaded / e.total) * 100)}%`; };
      x.onload = () => (x.status === 200 ? resolve() : reject(Object.assign(new Error('http'), { status: x.status })));
      x.onerror = x.ontimeout = () => reject(Object.assign(new Error('network'), { status: 0 }));
      x.send(f);
    });
  }
  const fail = (item, text, final) => { item.state = 'failed'; item.final = final; paint(item, text, true); };
  async function run() {
    if (busy) return;
    busy = true;
    for (let item; (item = items.find((i) => i.state === 'waiting')); ) {
      try {
        if (!item.ready) { item.ready = await SMPImage.prepare(item.file); item.file = null; item.img.src = URL.createObjectURL(item.ready.thumb); }
      } catch { fail(item, t.bad, true); continue; }
      item.state = 'sending'; item.fill.style.width = '0'; paint(item, t.sending);
      try {
        await upload(item);
        item.state = 'sent'; item.ready = { thumb: null }; sent++; paint(item, t.sent);
      } catch (e) {
        if (e.status === 410) { fail(item, t.failed, true); show(t.invalid); break; }
        if (e.status === 415) fail(item, t.bad, true);
        else if (e.status === 413) fail(item, t.big, true);
        else if (e.status === 429) fail(item, t.limit, false);
        else if (++item.tries < 4) { item.state = 'waiting'; paint(item, navigator.onLine ? t.sending : t.waiting); await new Promise((r) => setTimeout(r, 1500 * 2 ** item.tries)); }
        else fail(item, t.failed, false);
      }
    }
    busy = false;
    status();
  }
  $('again').addEventListener('click', load);
  $('take').addEventListener('click', () => $('camera').click());
  $('choose').addEventListener('click', () => $('files').click());
  for (const id of ['camera', 'files']) $(id).addEventListener('change', (e) => { add([...e.target.files]); e.target.value = ''; });
  addEventListener('online', () => { for (const i of items) if (i.state === 'failed' && !i.final) { i.state = 'waiting'; i.tries = 0; } run(); });
  addEventListener('offline', status);
  addEventListener('beforeunload', (e) => { if (items.some((i) => i.state === 'waiting' || i.state === 'sending')) e.preventDefault(); });
  addEventListener('hashchange', () => location.reload());
  load();
})();
