// Crea una imagen 1290×2796 con cualquier versículo, para compartir o usar de fondo.
export async function crearImagen({ texto, cita, escena, color }) {
  const W = 1290, H = 2796, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'), img = new Image();
  img.src = `/arte/${escena}.jpg`;
  await Promise.all([img.decode(), document.fonts.load('500 76px Lora', texto), document.fonts.load('600 50px "Nunito Sans"', cita)]);
  x.drawImage(img, 0, 0, W, H);
  const g = x.createLinearGradient(0, 0, 0, H), a = (n) => color + Math.round(n * 255).toString(16).padStart(2, '0');
  g.addColorStop(.18, a(.12)); g.addColorStop(.4, a(.66)); g.addColorStop(.64, a(.62)); g.addColorStop(.8, a(0));
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  let t = 76, ls, il;
  for (; ; t -= 2) {
    x.font = `500 ${t}px Lora`; il = t * 1.36; ls = []; let r = '';
    for (const p of texto.split(' ')) { const n = r ? `${r} ${p}` : p; if (r && x.measureText(n).width > W - 230) { ls.push(r); r = p; } else r = n; }
    ls.push(r); if (ls.length * il <= 900 || t <= 26) break;
  }
  const y0 = Math.max(990, 1450 - (ls.length * il + 100) / 2) + t;
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.shadowColor = a(.8); x.shadowBlur = 18;
  ls.forEach((l, i) => x.fillText(l, W / 2, y0 + i * il));
  x.font = '600 50px "Nunito Sans"'; x.fillText(cita, W / 2, y0 + ls.length * il + 30);
  const blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', .9));
  return new File([blob], `${cita.replace(/[^\p{L}\d]+/gu, '-')}.jpg`, { type: 'image/jpeg' });
}
/** Abre el menú de compartir del teléfono; en computadora, descarga. Devuelve qué pasó. */
export async function compartirArchivo(file) {
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return 'compartido'; } catch (e) { if (e.name === 'AbortError') return 'cancelado'; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3e4); return 'descargado';
}
