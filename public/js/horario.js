// Horario y festivos de Colombia. Funciones puras: reciben la fecha, no leen el reloj.

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

// Las fechas se manejan como medianoche UTC del día de Bogotá.
export function ahoraEnBogota(fecha = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Bogota", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(fecha).map((x) => [x.type, x.value])
  );
  return { dia: new Date(Date.UTC(p.year, p.month - 1, p.day)), minutos: Number(p.hour) * 60 + Number(p.minute) };
}

export const esDeHoy = (fecha) => Boolean(fecha) && +ahoraEnBogota(fecha).dia === +ahoraEnBogota().dia;

const sumar = (d, n) => new Date(d.getTime() + n * 864e5);
const iso = (d) => d.toISOString().slice(0, 10);
const alLunes = (d) => sumar(d, (8 - d.getUTCDay()) % 7);

function pascua(a) {
  const g = a % 19, c = Math.floor(a / 100), h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30;
  const i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11));
  const j = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7;
  const l = i - j, mes = 3 + Math.floor((l + 40) / 44);
  return new Date(Date.UTC(a, mes - 1, l + 28 - 31 * Math.floor(mes / 4)));
}

export function festivos(a) {
  const f = (m, d) => new Date(Date.UTC(a, m - 1, d));
  const p = pascua(a);
  return new Set([
    f(1, 1), f(5, 1), f(7, 20), f(8, 7), f(12, 8), f(12, 25),
    ...[f(1, 6), f(3, 19), f(6, 29), f(8, 15), f(10, 12), f(11, 1), f(11, 11)].map(alLunes),
    sumar(p, -3), sumar(p, -2), sumar(p, 43), sumar(p, 64), sumar(p, 71),
  ].map(iso));
}

const aMin = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
export const hora = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h >= 12 ? "p.m." : "a.m."}`;
};

function horarioDe(horarios, dia) {
  const especial = festivos(dia.getUTCFullYear()).has(iso(dia)) && horarios.find((h) => /festivo/i.test(h.etiqueta));
  return especial || horarios.find((h) => (h.dias || []).includes(dia.getUTCDay()));
}

export function estado(horarios, { dia, minutos }) {
  const hoy = horarioDe(horarios, dia);
  if (hoy && minutos >= aMin(hoy.abre) && minutos < aMin(hoy.cierra))
    return { abierto: true, texto: `Abierto hasta las ${hora(hoy.cierra)}` };
  if (hoy && minutos < aMin(hoy.abre))
    return { abierto: false, texto: `Abrimos hoy a las ${hora(hoy.abre)}` };
  for (let i = 1; i <= 7; i++) {
    const d = sumar(dia, i), h = horarioDe(horarios, d);
    if (h) return { abierto: false, texto: `Abrimos ${i === 1 ? "mañana" : "el " + DIAS[d.getUTCDay()]} a las ${hora(h.abre)}` };
  }
  return { abierto: false, texto: "Cerrado por ahora" };
}
