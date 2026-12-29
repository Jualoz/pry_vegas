import { loadPublicContent, money } from "./store.js";
import { ahoraEnBogota, esDeHoy, estado, hora } from "./horario.js";

const WHATSAPP = "573223552844";
const waLink = (msg) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

let content;
let abierto = { abierto: true, texto: "" };

// ---------- Planes ----------
function elegirPlan(p) {
  const msg = `Hola, Las Vegas. Quiero el ${p.titulo} (${money(p.precio)} por ${p.periodo}).\n\nNombre: \nEmpiezo el: \nDomicilio o en el local: `;
  $$(".js-plan").forEach((a) => {
    a.href = waLink(msg);
    $("span", a).textContent = `Pedir ${p.titulo}`;
  });
}

function renderPlanes() {
  // El destacado va primero y queda elegido.
  const planes = [...content.planes].sort((a, b) => Boolean(b.destacado) - Boolean(a.destacado));
  const lista = $("#listaPlanes");
  lista.innerHTML = planes
    .map((p, i) => `
      <label class="plan">
        <input type="radio" name="plan" value="${i}"${i === 0 ? " checked" : ""}>
        <b>${esc(p.titulo)}</b>
        <span class="plan__precio">${money(p.precio)}<small>por ${esc(p.periodo)}</small></span>
        <span class="plan__desc">${esc(p.desc)}</span>
      </label>`)
    .join("");
  lista.removeAttribute("aria-busy");
  lista.addEventListener("change", (e) => elegirPlan(planes[e.target.value]));
  if (planes[0]) elegirPlan(planes[0]);
}

// ---------- Menú ----------
const GRUPOS = [["especiales", "Especiales"], ["corrientes", "Corrientes"], ["adicionales", "Adicionales"]];
const pedido = new Map(); // "lista.indice" → cantidad
const item = (id) => { const [l, i] = id.split("."); return content[l][i]; };
// Las fotos de Unsplash son de referencia, no del restaurante: solo se muestran fotos propias.
const fotoPropia = (d) => d.img && !d.img.includes("images.unsplash.com");

const control = (id) => {
  const n = pedido.get(id) || 0, nombre = esc(item(id).nombre);
  return n
    ? `<div class="cant"><button data-id="${id}" data-d="-1" aria-label="Quitar ${nombre}">−</button><span>${n}</span><button data-id="${id}" data-d="1" aria-label="Agregar otro: ${nombre}">+</button></div>`
    : `<button class="mas" data-id="${id}" data-d="1" aria-label="Agregar ${nombre}">Agregar</button>`;
};

function renderMenu(actualizado) {
  const deHoy = esDeHoy(actualizado);
  $("#menuT").textContent = deHoy ? "Menú de hoy" : "Nuestro menú";
  $("#menuSub").textContent = deHoy
    ? "Agrega lo que quieras y envía todo en un solo mensaje."
    : "Agrega lo que quieras y envía todo en un solo mensaje. Te confirmamos por WhatsApp qué hay hoy.";

  $("#carta").innerHTML = GRUPOS.map(([lista, titulo]) => {
    const filas = (content[lista] || []).map((d, i) => ({ d, id: `${lista}.${i}`, agotado: d.disponible === false }));
    if (!filas.length) return "";
    filas.sort((a, b) => a.agotado - b.agotado);
    return `<section class="grupo"><h3>${titulo}</h3><ul>${filas
      .map(({ d, id, agotado }) => `
        <li class="plato${agotado ? " agotado" : ""}">
          <div class="plato__txt">${fotoPropia(d) ? `<img class="plato__foto" src="${esc(d.img)}" alt="" loading="lazy">` : ""}<div><b>${esc(d.nombre)}</b>${d.desc ? `<p>${esc(d.desc)}</p>` : ""}</div></div>
          <span class="plato__precio">${money(d.precio)}</span>
          <div class="plato__ctl"${agotado ? "" : ` data-ctl="${id}"`}>${agotado ? '<span class="agotado__txt">Agotado hoy</span>' : control(id)}</div>
        </li>`)
      .join("")}</ul></section>`;
  }).join("");
  $("#carta").removeAttribute("aria-busy");
}

// ---------- Pedido ----------
let entrega = "Domicilio";
const resumen = () => {
  const lineas = [...pedido].map(([id, n]) => ({ n, nombre: item(id).nombre, sub: n * Number(item(id).precio) }));
  return { lineas, total: lineas.reduce((s, l) => s + l.sub, 0), unidades: lineas.reduce((s, l) => s + l.n, 0) };
};

function mensajePedido({ lineas, total }) {
  return [
    "Hola, Las Vegas. Quiero pedir:",
    ...lineas.map((l) => `${l.n} x ${l.nombre}: ${money(l.sub)}`),
    `Total: ${money(total)}`,
    "",
    `Entrega: ${entrega}`,
    "Nombre: ",
    ...(entrega === "Domicilio" ? ["Dirección: "] : []),
  ].join("\n");
}

function renderPedido() {
  const r = resumen();
  const cuerpo = $("#pedidoCuerpo");
  if (!r.unidades) {
    cuerpo.innerHTML = '<p class="pedido__vacio">Aún no has agregado nada. Elige tus platos del menú y aquí verás el total.</p>';
  } else {
    cuerpo.innerHTML = `
      <ul class="pedido__items">${r.lineas.map((l) => `<li><span>${l.n} × ${esc(l.nombre)}</span><span>${money(l.sub)}</span></li>`).join("")}</ul>
      <p class="pedido__total"><span>Total</span><span>${money(r.total)}</span></p>
      <fieldset class="entrega"><legend>¿Cómo lo quieres?</legend>
        ${["Domicilio", "Lo recojo en el local"].map((o) => `<label><input type="radio" name="entrega" value="${o}"${o === entrega ? " checked" : ""}>${o}</label>`).join("")}
      </fieldset>
      <a class="btn btn--main btn--ancho" id="enviar" target="_blank" rel="noopener" href="${waLink(mensajePedido(r))}">
        <svg class="ico" aria-hidden="true"><use href="#i-wa"/></svg><span>Enviar pedido</span></a>
      <p class="pedido__nota">${abierto.abierto ? "Se abre WhatsApp con el mensaje listo. Fuera de San Francisco el domicilio se cobra aparte." : `Ahora estamos cerrados. ${esc(abierto.texto)}; puedes dejar tu pedido escrito.`}</p>`;
  }
  $("#barraTxt").textContent = `${r.unidades} en tu pedido · ${money(r.total)}`;
  actualizarBarra();
}

let pedidoVisible = false;
function actualizarBarra() {
  const ver = pedido.size > 0 && !pedidoVisible;
  $("#barra").hidden = !ver;
  document.body.classList.toggle("con-barra", ver);
}

function initPedido() {
  $("#carta").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-id]");
    if (!b) return;
    const { id } = b.dataset, d = Number(b.dataset.d);
    const n = (pedido.get(id) || 0) + d;
    if (n > 0) pedido.set(id, n); else pedido.delete(id);
    const caja = b.closest("[data-ctl]");
    caja.innerHTML = control(id);
    (caja.querySelector(`[data-d="${d}"]`) || caja.querySelector("button")).focus({ preventScroll: true });
    renderPedido();
    const r = resumen();
    $("#anuncio").textContent = r.unidades ? `${r.unidades} en tu pedido, total ${money(r.total)}` : "Tu pedido está vacío";
  });
  $("#pedidoCuerpo").addEventListener("change", (e) => {
    if (e.target.name !== "entrega") return;
    entrega = e.target.value;
    $("#enviar").href = waLink(mensajePedido(resumen()));
  });
  new IntersectionObserver(([e]) => { pedidoVisible = e.isIntersecting; actualizarBarra(); }).observe($("#pedido"));
}

// ---------- Resto de la página ----------
function renderEstado() {
  abierto = estado(content.horarios, ahoraEnBogota());
  const el = $("#estado");
  el.textContent = abierto.texto;
  el.classList.toggle("abierto", abierto.abierto);
}

async function init() {
  const cargado = await loadPublicContent();
  content = cargado.content;

  const aviso = content.aviso?.trim();
  if (aviso) { $("#aviso").textContent = aviso; $("#aviso").hidden = false; }

  renderEstado();
  renderPlanes();
  renderMenu(cargado.actualizado);
  initPedido();
  renderPedido();
  setInterval(renderEstado, 60000);

  $("#incluye").innerHTML = content.incluye.map((i) => `<li>${esc(i)}</li>`).join("");
  $("#extras").innerHTML = content.extras
    .map((x) => `<li><b>${esc(x.titulo)}</b><p>${esc(x.desc)}</p>
      <a href="${waLink(`Hola, Las Vegas. Quiero información sobre: ${x.titulo}.`)}" target="_blank" rel="noopener" aria-label="Consultar por WhatsApp: ${esc(x.titulo)}">Consultar por WhatsApp</a></li>`)
    .join("");
  $("#horario").innerHTML = content.horarios
    .map((h) => `<span>${esc(h.etiqueta)}: ${hora(h.abre)} a ${hora(h.cierra)}</span>`)
    .join("");
}

init();
