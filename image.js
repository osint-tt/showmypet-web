'use strict';
// Préparation des photos dans le navigateur : date d'origine lue, puis image redessinée, donc sans aucune métadonnée.
const SMPImage = (() => {
  async function takenAt(file) {
    try {
      const v = new DataView(await file.slice(0, 262144).arrayBuffer());
      if (v.getUint16(0) !== 0xffd8) return null;
      let i = 2;
      while (i + 4 < v.byteLength) {
        const marker = v.getUint16(i), len = v.getUint16(i + 2);
        if (marker === 0xffe1 && v.getUint32(i + 4) === 0x45786966) {
          const t = i + 10, le = v.getUint16(t) === 0x4949, u16 = (o) => v.getUint16(o, le), u32 = (o) => v.getUint32(o, le);
          const find = (dir, tag) => { const n = u16(dir); for (let k = 0; k < n; k++) { const e = dir + 2 + k * 12; if (u16(e) === tag) return e; } return 0; };
          const main = t + u32(t + 4), sub = find(main, 0x8769);
          const e = (sub && find(t + u32(sub + 8), 0x9003)) || find(main, 0x0132);
          if (!e) return null;
          let s = '';
          for (let k = 0, o = t + u32(e + 8); k < 19; k++) s += String.fromCharCode(v.getUint8(o + k));
          const m = /^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d):(\d\d)$/.exec(s);
          return m ? new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +m[6]) : null;
        }
        if ((marker & 0xff00) !== 0xff00 || marker === 0xffda) return null;
        i += 2 + len;
      }
    } catch { /* pas d'EXIF lisible */ }
    return null;
  }
  function decode(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('not_an_image')); };
      img.src = url;
    });
  }
  function draw(img, max, quality) {
    const w0 = img.naturalWidth, h0 = img.naturalHeight, k = Math.min(1, max / Math.max(w0, h0));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w0 * k)); c.height = Math.max(1, Math.round(h0 * k));
    const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    x.imageSmoothingQuality = 'high';
    x.drawImage(img, 0, 0, c.width, c.height);
    return new Promise((resolve, reject) => c.toBlob((b) => { c.width = c.height = 0; if (b) resolve(b); else reject(new Error('not_an_image')); }, 'image/jpeg', quality));
  }
  async function prepare(file) {
    const exif = await takenAt(file), img = await decode(file);
    const [full, thumb] = [await draw(img, 2048, 0.84), await draw(img, 480, 0.74)];
    const date = exif ?? (file.lastModified ? new Date(file.lastModified) : new Date());
    return { full, thumb, date: date > new Date() ? new Date() : date };
  }
  return { prepare };
})();
