"use strict";
/* Prototipo de autopedido La Rufina.
   - Todo texto se pinta con textContent (sin innerHTML con datos) para evitar XSS.
   - La mesa llega por ?mesa=N SOLO en el demo. En producción el QR lleva un token firmado
     por el servidor (no editable) y el backend valida mesa, precios y cantidades. */

const $ = (s, el = document) => el.querySelector(s);
const app = $("#app");
const cop = n => "$" + Math.round(n).toLocaleString("es-CO");
const MAX_QTY = 20;
const NOTE_MAX = 120;

function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const kid of kids.flat()) {
    if (kid == null || kid === false) continue;
    el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return el;
}

// ---------- Estado ----------
const params = new URLSearchParams(location.search);
const mesaRaw = parseInt(params.get("mesa"), 10);
const MESA = Number.isInteger(mesaRaw) && mesaRaw > 0 && mesaRaw < 1000 ? mesaRaw : 12;

const state = {
  vista: "inicio",          // inicio | carta | pedido | estado | cuenta
  carta: "comida",
  carrito: [],              // {key, item, sel:{grupoId:[nombres]}, nota, qty, unit}
  enviados: [],             // {num, lineas, total, hora, paso}
  nombre: "",
};
let numPedido = 100;

const ITEMS = new Map();
CARTA.forEach(c => c.secciones.forEach(s => s.items.forEach(it => ITEMS.set(it.id, { ...it, seccion: s }))));

// ---------- Precio (en el demo; en producción lo calcula el servidor con Siesa) ----------
function precioUnitario(item, sel) {
  let p = item.p || 0;
  for (const g of item.mods || []) {
    for (const nombre of sel[g.id] || []) {
      const op = g.opciones.find(o => o.n === nombre);
      if (op && op.p) p += op.p;
    }
  }
  return p;
}
function precioDesde(item) {
  const base = (item.mods || []).find(g => g.base);
  if (base) return Math.min(...base.opciones.map(o => (item.p || 0) + (o.p || 0)));
  return item.p;
}
const totalCarrito = () => state.carrito.reduce((a, l) => a + l.unit * l.qty, 0);
const unidades = () => state.carrito.reduce((a, l) => a + l.qty, 0);

// ---------- Navegación ----------
function ir(vista) {
  state.vista = vista;
  render();
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
}

function render() {
  app.replaceChildren(
    ({ inicio: vInicio, carta: vCarta, pedido: vPedido, estado: vEstado, cuenta: vCuenta })[state.vista]()
  );
  const barra = barraPedido();
  if (barra) app.append(barra);
}

function cabecera(titulo, volver = "inicio") {
  return h("header", { class: "top" },
    h("button", { class: "top__back", "aria-label": "Volver", onclick: () => ir(volver) }, "‹"),
    h("div", { class: "top__title" }, titulo),
    h("div", { class: "top__mesa", "aria-label": "Mesa " + MESA }, "Mesa ", h("b", {}, MESA)));
}

// ---------- Inicio ----------
function vInicio() {
  const accion = (titulo, sub, fn, cls = "") =>
    h("button", { class: "accion " + cls, onclick: fn },
      h("span", { class: "accion__t" }, titulo), h("span", { class: "accion__s" }, sub));

  return h("section", { class: "inicio" },
    h("div", { class: "hero" },
      h("img", { class: "hero__logo", src: IMG + "others/ebefcbbc-0d24-4f23-b50b-86cfe59c3a15.webp", alt: "La Rufina", onerror: e => e.target.replaceWith(h("h1", { class: "hero__fallback" }, "La Rufina")) }),
      h("div", { class: "mesa-badge" }, h("span", {}, "Estás en la mesa"), h("strong", {}, MESA))),
    h("div", { class: "acciones" },
      accion("Ver la carta", "Pide comida y bebidas sin esperar", () => { state.carta = "comida"; ir("carta"); }, "accion--main"),
      accion("Otra ronda", "Cócteles, vinos y bebidas sin licor", () => { state.carta = "bebidas"; ir("carta"); }),
      accion("Postres", "Para cerrar bien", () => { state.carta = "comida"; ir("carta"); requestAnimationFrame(() => document.getElementById("sec-postres")?.scrollIntoView()); }),
      accion("Llamar al mesero", "Alguien del equipo viene a tu mesa", () => toast("Listo, un mesero va para la mesa " + MESA + ".")),
      state.enviados.length ? accion("Ver mis pedidos", state.enviados.length + (state.enviados.length === 1 ? " pedido enviado" : " pedidos enviados"), () => ir("estado")) : null,
      accion("Pedir la cuenta", "Te la llevamos a la mesa", () => ir("cuenta"), "accion--cuenta")),
    h("p", { class: "pie" }, "Mesas de afuera · Pedido directo a cocina"));
}

// ---------- Carta ----------
function vCarta() {
  const carta = CARTA.find(c => c.id === state.carta);
  const tabs = h("div", { class: "tabs", role: "tablist" },
    CARTA.map(c => h("button", {
      role: "tab", "aria-selected": String(c.id === state.carta), class: "tab",
      onclick: () => { state.carta = c.id; render(); window.scrollTo(0, 0); }
    }, c.nombre)));

  const chips = h("nav", { class: "chips", "aria-label": "Secciones" },
    carta.secciones.map(s => h("a", { class: "chip", href: "#sec-" + s.id,
      onclick: e => { e.preventDefault(); document.getElementById("sec-" + s.id).scrollIntoView({ behavior: "smooth" }); } }, s.nombre)));

  const secciones = carta.secciones.map(s =>
    h("section", { class: "seccion", id: "sec-" + s.id },
      h("div", { class: "seccion__head" },
        h("h2", {}, s.nombre)),
      h("ul", { class: "items" }, s.items.map(it => {
        const item = ITEMS.get(it.id);
        const enCarrito = state.carrito.filter(l => l.item.id === it.id).reduce((a, l) => a + l.qty, 0);
        return h("li", {},
          h("button", { class: "item", onclick: () => abrirItem(item) },
            h("span", { class: "item__txt" },
              h("span", { class: "item__n" }, it.n, it.tag ? h("em", { class: "tag" }, it.tag) : null),
              h("span", { class: "item__d" }, it.d),
              h("span", { class: "item__p" }, (item.mods || []).some(g => g.base) ? "Desde " + cop(precioDesde(item)) : cop(it.p))),
            h("span", { class: "item__add", "aria-hidden": "true" }, enCarrito ? enCarrito : "+")));
      }))));

  return h("section", { class: "carta" }, cabecera("La carta"), tabs, chips, secciones);
}

// ---------- Hoja de producto (modificadores) ----------
function abrirItem(item, lineaEditar = null) {
  const sel = {};
  (item.mods || []).forEach(g => { sel[g.id] = lineaEditar ? [...(lineaEditar.sel[g.id] || [])] : []; });
  let qty = lineaEditar ? lineaEditar.qty : 1;
  let nota = lineaEditar ? lineaEditar.nota : "";

  const btnAgregar = h("button", { class: "cta" });
  const resumenTotal = h("strong", {});
  const resumenTxt = h("span", {});
  const errores = h("p", { class: "error", role: "alert" });

  const faltantes = () => (item.mods || []).filter(g => g.obligatorio && !(sel[g.id] || []).length);
  const actualizar = () => {
    btnAgregar.textContent = (lineaEditar ? "Guardar " : "Agregar ") + cop(precioUnitario(item, sel) * qty);
    btnAgregar.classList.toggle("cta--off", faltantes().length > 0);
    // Total del pedido mientras se escoge: lo que ya hay + este plato (si se edita, reemplaza la línea)
    const base = totalCarrito() - (lineaEditar ? lineaEditar.unit * lineaEditar.qty : 0);
    const nuevo = base + precioUnitario(item, sel) * qty;
    resumenTxt.textContent = state.carrito.length ? "Tu pedido con este plato" : "Tu pedido";
    resumenTotal.textContent = cop(nuevo);
  };

  const grupos = (item.mods || []).map(g => {
    const name = "g-" + g.id;
    return h("fieldset", { class: "grupo", id: "fs-" + g.id },
      h("legend", {}, g.nombre,
        g.obligatorio ? h("span", { class: "req" }, "Obligatorio") : h("span", { class: "opt" }, g.tipo === "varios" ? "Opcional" : ""),
      ),
      g.ejemplo ? h("p", { class: "nota-ej" }, "Adiciones y precios de ejemplo, se confirman con Siesa.") : null,
      g.opciones.map(op => {
        const checked = (sel[g.id] || []).includes(op.n);
        const input = h("input", { type: g.tipo === "uno" ? "radio" : "checkbox", name, value: op.n, checked,
          onchange: e => {
            if (g.tipo === "uno") sel[g.id] = [op.n];
            else sel[g.id] = e.target.checked ? [...sel[g.id], op.n] : sel[g.id].filter(n => n !== op.n);
            document.getElementById("fs-" + g.id).classList.remove("grupo--falta");
            actualizar();
          } });
        const precio = g.base ? cop((item.p || 0) + (op.p || 0)) : op.p ? "+" + cop(op.p) : "";
        return h("label", { class: "op" }, input, h("span", { class: "op__n" }, op.n), h("span", { class: "op__p" }, precio));
      }));
  });

  const qtyOut = h("output", { class: "qty__n", "aria-live": "polite" }, qty);
  const setQty = n => { qty = Math.max(1, Math.min(MAX_QTY, n)); qtyOut.textContent = qty; actualizar(); };

  const textarea = h("textarea", { id: "nota", maxlength: NOTE_MAX, rows: 2, placeholder: "Ej: salsa aparte, sin hielo",
    oninput: e => { nota = e.target.value.slice(0, NOTE_MAX); } });
  textarea.value = nota;

  btnAgregar.addEventListener("click", () => {
    const f = faltantes();
    if (f.length) {
      f.forEach(g => document.getElementById("fs-" + g.id).classList.add("grupo--falta"));
      errores.textContent = "Elige " + f.map(g => g.nombre.toLowerCase()).join(" y ") + " para continuar.";
      document.getElementById("fs-" + f[0].id).scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const linea = { item, sel: structuredClone(sel), nota: nota.trim(), qty, unit: precioUnitario(item, sel) };
    linea.key = item.id + JSON.stringify(linea.sel) + linea.nota;
    if (lineaEditar) {
      Object.assign(lineaEditar, linea);
    } else {
      const igual = state.carrito.find(l => l.key === linea.key);
      if (igual) igual.qty = Math.min(MAX_QTY, igual.qty + qty); else state.carrito.push(linea);
    }
    cerrarSheet();
    render();
    if (!lineaEditar) toast(qty + " × " + item.n + " en tu pedido");
  });

  abrirSheet(
    h("div", { class: "sheet__band" }, item.seccion.nombre),
    h("div", { class: "sheet__content" },
      h("h3", { id: "sheet-title" }, item.n),
      h("p", { class: "sheet__desc" }, item.d),
      grupos,
      h("div", { class: "grupo" },
        h("label", { for: "nota", class: "legend-like" }, "Nota para cocina", h("span", { class: "opt" }, "Opcional")),
        textarea),
      errores),
    h("div", { class: "sheet__foot" },
      h("div", { class: "sheet__total", "aria-live": "polite" }, resumenTxt, resumenTotal),
      h("div", { class: "qty" },
        h("button", { "aria-label": "Quitar uno", onclick: () => setQty(qty - 1) }, "−"),
        qtyOut,
        h("button", { "aria-label": "Agregar uno", onclick: () => setQty(qty + 1) }, "+")),
      btnAgregar));
  actualizar();
}

function abrirSheet(...nodes) {
  const sheet = $("#sheet");
  $("#sheet-body").replaceChildren(...nodes);
  sheet.hidden = false;
  document.body.classList.add("lock");
  requestAnimationFrame(() => sheet.classList.add("open"));
  $(".sheet__panel").focus?.();
}
function cerrarSheet() {
  const sheet = $("#sheet");
  sheet.classList.remove("open");
  document.body.classList.remove("lock");
  setTimeout(() => { sheet.hidden = true; }, 220);
}
$("#sheet").addEventListener("click", e => { if (e.target.hasAttribute("data-close")) cerrarSheet(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#sheet").hidden) cerrarSheet(); });

// ---------- Barra inferior ----------
function barraPedido() {
  if (!state.carrito.length || state.vista === "pedido") return null;
  return h("button", { class: "barra", onclick: () => ir("pedido") },
    h("span", { class: "barra__n" }, unidades()),
    h("span", {}, "Ver mi pedido"),
    h("span", { class: "barra__t" }, cop(totalCarrito())));
}

// ---------- Pedido ----------
function detalleSel(l) {
  const partes = [];
  for (const g of l.item.mods || []) for (const n of l.sel[g.id] || []) partes.push(n);
  return partes;
}

function vPedido() {
  if (!state.carrito.length) {
    return h("section", { class: "pedido" }, cabecera("Tu pedido", "carta"),
      h("div", { class: "vacio" },
        h("p", {}, "Tu pedido está vacío."),
        h("button", { class: "cta", onclick: () => ir("carta") }, "Ver la carta")));
  }
  const nombre = h("input", { id: "nombre", maxlength: 40, autocomplete: "given-name", placeholder: "Para saber a quién entregar",
    oninput: e => { state.nombre = e.target.value.slice(0, 40); } });
  nombre.value = state.nombre;

  return h("section", { class: "pedido" }, cabecera("Tu pedido", "carta"),
    h("ul", { class: "lineas" }, state.carrito.map(l =>
      h("li", { class: "linea" },
        h("div", { class: "linea__main" },
          h("button", { class: "linea__n", onclick: () => abrirItem(l.item, l) }, l.item.n),
          detalleSel(l).length ? h("p", { class: "linea__mods" }, detalleSel(l).join(", ")) : null,
          l.nota ? h("p", { class: "linea__nota" }, "Nota: " + l.nota) : null,
          h("p", { class: "linea__p" }, cop(l.unit * l.qty))),
        h("div", { class: "qty qty--sm" },
          h("button", { "aria-label": "Quitar uno", onclick: () => { l.qty--; if (l.qty < 1) state.carrito.splice(state.carrito.indexOf(l), 1); render(); } }, l.qty === 1 ? "×" : "−"),
          h("output", { class: "qty__n" }, l.qty),
          h("button", { "aria-label": "Agregar uno", onclick: () => { l.qty = Math.min(MAX_QTY, l.qty + 1); render(); } }, "+"))))),
    h("button", { class: "link", onclick: () => ir("carta") }, "Agregar algo más"),
    h("div", { class: "grupo" }, h("label", { for: "nombre", class: "legend-like" }, "Tu nombre", h("span", { class: "opt" }, "Opcional")), nombre),
    h("div", { class: "total" }, h("span", {}, "Total"), h("strong", {}, cop(totalCarrito()))),
    h("p", { class: "aviso" }, "Pagas al final con el mesero. Incluye impoconsumo."),
    h("button", { class: "cta cta--brasa", onclick: enviarPedido }, "Enviar pedido a cocina"));
}

function enviarPedido() {
  // Producción: POST al backend con {token_mesa, lineas:[{item_id, sel, nota, qty}]}.
  // El backend recalcula precios desde Siesa, valida cantidades (1..20) y deja el pedido
  // en la cola de autopedido (t9678) como PENDIENTE para que el personal lo marche.
  const pedido = {
    num: ++numPedido,
    lineas: state.carrito.map(l => ({ ...l })),
    total: totalCarrito(),
    hora: new Date(),
    paso: 0,
  };
  state.enviados.unshift(pedido);
  state.carrito = [];
  ir("estado");
  setTimeout(() => { pedido.paso = 1; if (state.vista === "estado") render(); }, 4000);
  setTimeout(() => { pedido.paso = 2; if (state.vista === "estado") render(); }, 11000);
}

// ---------- Estado de pedidos ----------
const PASOS = [
  ["Recibido", "El equipo confirma tu pedido."],
  ["En cocina", "Ya lo están preparando."],
  ["En camino", "Va para tu mesa."],
];
function vEstado() {
  return h("section", { class: "estado" }, cabecera("Mis pedidos"),
    state.enviados.map(p =>
      h("article", { class: "pedido-card" },
        h("div", { class: "pedido-card__head" },
          h("h2", {}, "Pedido #" + p.num),
          h("span", {}, p.hora.toLocaleTimeString("es-CO", { hour: "numeric", minute: "2-digit" }))),
        h("ol", { class: "pasos" }, PASOS.map(([t, d], i) =>
          h("li", { class: i < p.paso ? "hecho" : i === p.paso ? "actual" : "" },
            h("strong", {}, t), i === p.paso ? h("span", {}, d) : null))),
        h("ul", { class: "resumen" }, p.lineas.map(l =>
          h("li", {}, h("span", {}, l.qty + " × " + l.item.n), h("span", {}, cop(l.unit * l.qty))))))),
    h("div", { class: "acciones acciones--fila" },
      h("button", { class: "cta", onclick: () => ir("carta") }, "Pedir algo más"),
      h("button", { class: "cta cta--linea", onclick: () => ir("cuenta") }, "Pedir la cuenta")));
}

// ---------- Cuenta ----------
function vCuenta() {
  const consumo = state.enviados.reduce((a, p) => a + p.total, 0);
  let propina = true;
  const totalEl = h("strong", {});
  const propEl = h("span", {});
  const pintar = () => {
    const prop = propina ? Math.round(consumo * 0.1) : 0;
    propEl.textContent = cop(prop);
    totalEl.textContent = cop(consumo + prop);
  };
  const chk = h("input", { type: "checkbox", checked: true, onchange: e => { propina = e.target.checked; pintar(); } });
  pintar();

  if (!consumo) {
    return h("section", { class: "cuenta" }, cabecera("La cuenta"),
      h("div", { class: "vacio" },
        h("p", {}, "Aún no hay pedidos enviados desde esta mesa en el app."),
        h("p", { class: "aviso" }, "Si pediste con el mesero, igual te llevamos la cuenta."),
        h("button", { class: "cta", onclick: () => { toast("Listo, te llevamos la cuenta a la mesa " + MESA + "."); ir("inicio"); } }, "Pedir la cuenta")));
  }

  return h("section", { class: "cuenta" }, cabecera("La cuenta"),
    h("div", { class: "cuenta__tabla" },
      h("div", {}, h("span", {}, "Consumo"), h("span", {}, cop(consumo))),
      h("label", { class: "propina" }, chk, h("span", {}, "Propina voluntaria sugerida (10%)"), propEl),
      h("div", { class: "cuenta__total" }, h("span", {}, "Total"), totalEl)),
    h("p", { class: "aviso" }, "La propina es voluntaria. Puedes quitarla o cambiarla al pagar."),
    h("button", { class: "cta cta--brasa", onclick: () => { toast("Listo, el mesero te lleva la cuenta a la mesa " + MESA + "."); ir("inicio"); } }, "Pedir la cuenta"));
}

// ---------- Toast ----------
let toastT;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.hidden = false;
  t.classList.add("show");
  clearTimeout(toastT);
  toastT = setTimeout(() => { t.classList.remove("show"); setTimeout(() => { t.hidden = true; }, 250); }, 2600);
}

render();
