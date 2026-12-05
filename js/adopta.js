/*
  LATIDO SILVESTRE · adopta.js
  Pinta las tarjetas de cada colección desde datos/productos.js
  según el campo "secciones" (especies-favoritas, camisetas, tazas).
*/
(function () {
  "use strict";
  document.querySelectorAll("[data-seccion]").forEach(function (contenedor) {
    const seccion = contenedor.dataset.seccion;
    PRODUCTOS.filter(function (p) { return p.secciones.indexOf(seccion) !== -1; })
      .forEach(function (p) { contenedor.appendChild(LS.tarjetaProducto(p)); });
  });
})();
