/*
  LATIDO SILVESTRE · carrito.js
  Carrito compartido entre páginas (localStorage).
  Requiere (antes): datos/productos.js y js/global.js
  API pública: Carrito.agregar(id, cantidad, talla), Carrito.abrir(), Carrito.cerrar()
*/
const Carrito = (function () {
  "use strict";

  const CLAVE = "latido-silvestre-carrito";
  const panel = document.querySelector(".carrito");
  const lista = panel ? panel.querySelector(".carrito__lista") : null;
  const totalEl = panel ? panel.querySelector(".carrito__total-valor") : null;

  function leer() {
    try {
      const datos = JSON.parse(localStorage.getItem(CLAVE) || "[]");
      return Array.isArray(datos) ? datos.filter(function (i) { return LS.buscarProducto(i.id); }) : [];
    } catch (e) { return []; }
  }

  function guardar(items) {
    try { localStorage.setItem(CLAVE, JSON.stringify(items)); } catch (e) { /* sin almacenamiento */ }
  }

  function clave(id, talla) { return id + "|" + (talla || ""); }

  function agregar(id, cantidad, talla) {
    if (!LS.buscarProducto(id)) return;
    const items = leer();
    const existente = items.find(function (i) { return clave(i.id, i.talla) === clave(id, talla); });
    if (existente) existente.cantidad += cantidad || 1;
    else items.push({ id: id, talla: talla || "", cantidad: cantidad || 1 });
    guardar(items);
    pintar();
    abrir();
  }

  function cambiarCantidad(indice, delta) {
    const items = leer();
    if (!items[indice]) return;
    items[indice].cantidad = Math.max(1, items[indice].cantidad + delta);
    guardar(items);
    pintar();
  }

  function eliminar(indice) {
    const items = leer();
    items.splice(indice, 1);
    guardar(items);
    pintar();
  }

  function total(items) {
    return items.reduce(function (suma, i) { return suma + LS.buscarProducto(i.id).precio * i.cantidad; }, 0);
  }

  // Contador del encabezado: unidades totales en el carrito
  function pintarContador(items) {
    const unidades = items.reduce(function (suma, i) { return suma + i.cantidad; }, 0);
    document.querySelectorAll("[data-contador-carrito]").forEach(function (c) {
      c.textContent = unidades > 99 ? "99+" : String(unidades);
      c.hidden = unidades === 0;
    });
    document.querySelectorAll(".encabezado__carrito").forEach(function (b) {
      b.setAttribute("aria-label", "Abrir carrito" + (unidades ? " (" + unidades + " productos)" : ""));
    });
  }

  function pintar() {
    const items = leer();
    pintarContador(items);
    if (!lista) return;
    lista.replaceChildren();

    if (!items.length) {
      lista.appendChild(LS.crear("p", "carrito__vacio", "Tu carrito está vacío."));
    }

    items.forEach(function (item, indice) {
      const producto = LS.buscarProducto(item.id);
      const fila = LS.crear("article", "carrito-item");

      const img = LS.crear("img", "carrito-item__imagen");
      img.src = LS.raiz + producto.imagen;
      img.alt = producto.nombre;

      const info = LS.crear("div", "carrito-item__info");
      const nombre = LS.crear("a", "carrito-item__nombre", producto.nombre.replace(" – ", " - "));
      nombre.href = LS.urlProducto(producto.id);
      info.appendChild(nombre);
      if (item.talla) info.appendChild(LS.crear("p", "carrito-item__detalle", "Talla: " + item.talla));

      const cantidad = LS.crear("div", "carrito-item__cantidad");
      const menos = LS.crear("button", "", "-");
      menos.type = "button";
      menos.setAttribute("aria-label", "Restar uno");
      menos.addEventListener("click", function () { cambiarCantidad(indice, -1); });
      const mas = LS.crear("button", "", "+");
      mas.type = "button";
      mas.setAttribute("aria-label", "Sumar uno");
      mas.addEventListener("click", function () { cambiarCantidad(indice, 1); });
      cantidad.append(menos, LS.crear("span", "", String(item.cantidad)), mas);
      info.appendChild(cantidad);

      const borrar = LS.crear("button", "carrito-item__eliminar");
      borrar.type = "button";
      borrar.setAttribute("aria-label", "Eliminar " + producto.nombre);
      borrar.appendChild(LS.crear("i", "bx bx-trash"));
      borrar.addEventListener("click", function () { eliminar(indice); });

      fila.append(img, info, borrar);
      lista.appendChild(fila);
    });

    if (totalEl) totalEl.textContent = LS.formatearPrecio(total(items));
  }

  function abrir() {
    if (!panel) return;
    if (window.LSPaneles) window.LSPaneles.cerrarTodo();
    panel.classList.add("abierto");
    if (window.LSPaneles) window.LSPaneles.actualizarVelo();
  }

  function cerrar() {
    if (!panel) return;
    panel.classList.remove("abierto");
    if (window.LSPaneles) window.LSPaneles.actualizarVelo();
  }

  if (panel) {
    panel.querySelectorAll(".carrito__cerrar, .carrito__continuar").forEach(function (b) {
      b.addEventListener("click", cerrar);
    });
  }
  document.querySelectorAll("[data-abrir-carrito]").forEach(function (b) {
    b.addEventListener("click", function (e) { e.preventDefault(); abrir(); });
  });
  // Mantener sincronizadas varias pestañas abiertas
  window.addEventListener("storage", function (e) { if (e.key === CLAVE) pintar(); });

  pintar();

  return { agregar: agregar, abrir: abrir, cerrar: cerrar, leer: leer };
})();
