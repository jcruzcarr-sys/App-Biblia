// Lectura en voz alta con las voces del propio teléfono.
let turno = 0;
export const hayVoz = 'speechSynthesis' in globalThis;
const elegir = () => { const vs = speechSynthesis.getVoices().filter((v) => v.lang.startsWith('es')); const orden = ['es-AR', 'es-MX', 'es-US', 'es-ES']; return vs.sort((a, b) => (orden.indexOf(a.lang.replace('_', '-')) + 9) % 9 - (orden.indexOf(b.lang.replace('_', '-')) + 9) % 9)[0]; };
export function callar() { turno++; if (hayVoz) speechSynthesis.cancel(); }
/** Lee una lista de fragmentos; alPaso(i) avisa cuál suena y alFin() cuando termina. */
export function leer(partes, alPaso, alFin) {
  callar(); if (!hayVoz) return alFin?.();
  const yo = turno, voz = elegir();
  const seguir = (i) => {
    if (yo !== turno) return;
    if (i >= partes.length) return alFin?.();
    const u = new SpeechSynthesisUtterance(partes[i]); u.lang = voz?.lang || 'es'; if (voz) u.voice = voz; u.rate = .95;
    u.onstart = () => yo === turno && alPaso?.(i); u.onend = () => seguir(i + 1); u.onerror = () => yo === turno && alFin?.();
    speechSynthesis.speak(u);
  };
  seguir(0);
}
