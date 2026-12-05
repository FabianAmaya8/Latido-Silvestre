/*
  LATIDO SILVESTRE · catalogo.js
  Vista general: todos los productos de datos/productos.js agrupados por tipo.
  Los peluches usan la foto de su ficha para que el grupo sea uniforme
  (solo tres tienen foto de tarjeta en escena).
*/
(function () {
  "use strict";
  document.querySelectorAll("[data-tipo]").forEach(function (contenedor) {
    const tipo = contenedor.dataset.tipo;
    PRODUCTOS.filter(function (p) { return p.tipo === tipo; })
      .forEach(function (p) { contenedor.appendChild(LS.tarjetaProducto(p, tipo === "peluche")); });
  });
})();
