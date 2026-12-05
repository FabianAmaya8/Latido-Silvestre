/*
  LATIDO SILVESTRE · producto.js
  Plantilla única de ficha: producto.html?id=<id de datos/productos.js>.
  Tallas (camisetas), cantidad, agregar al carrito, sugerencias al azar y flecha de volver.
*/
(function () {
  "use strict";
  const ficha = document.querySelector(".ficha");
  const id = new URLSearchParams(location.search).get("id");
  const producto = id && LS.buscarProducto(id);

  // Flecha: vuelve a la página anterior del sitio; si no la hay, a Adopta
  ficha.querySelector(".ficha__volver").addEventListener("click", function (e) {
    if (document.referrer && history.length > 1) { e.preventDefault(); history.back(); }
  });

  if (!producto) {
    ficha.classList.add("ficha--vacia");
    ficha.querySelector(".ficha__no-encontrado").hidden = false;
    return;
  }

  document.title = producto.nombreCorto + " · Latido Silvestre";
  ficha.classList.add("ficha--" + producto.tipo);

  const imagen = ficha.querySelector(".ficha__imagen");
  imagen.src = LS.raiz + producto.imagen;
  imagen.alt = producto.nombre;
  ficha.querySelector(".ficha__nombre").textContent = producto.nombre;
  ficha.querySelector(".ficha__descripcion").textContent = producto.descripcion;
  ficha.querySelector(".ficha__precio").textContent = LS.formatearPrecio(producto.precio);
  const detalles = ficha.querySelector(".ficha__detalles");
  producto.detalles.forEach(function (d) { detalles.appendChild(LS.crear("li", "", d)); });

  // Tallas
  let talla = "";
  const bloqueTallas = ficha.querySelector(".ficha__tallas");
  const aviso = ficha.querySelector(".ficha__aviso");
  if (producto.tallas.length) {
    bloqueTallas.hidden = false;
    const grupo = bloqueTallas.querySelector(".tallas");
    producto.tallas.forEach(function (t) {
      const b = LS.crear("button", "talla", t);
      b.type = "button";
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", "false");
      b.addEventListener("click", function () {
        talla = t;
        aviso.hidden = true;
        grupo.querySelectorAll(".talla").forEach(function (x) {
          const activa = x === b;
          x.classList.toggle("seleccionada", activa);
          x.setAttribute("aria-checked", String(activa));
        });
      });
      grupo.appendChild(b);
    });
  }

  // Cantidad
  let cantidad = 1;
  const valor = ficha.querySelector(".cantidad__valor");
  ficha.querySelectorAll("[data-cantidad]").forEach(function (b) {
    b.addEventListener("click", function () {
      cantidad = Math.max(1, Math.min(99, cantidad + Number(b.dataset.cantidad)));
      valor.textContent = String(cantidad);
    });
  });

  // Agregar al carrito (abre el panel)
  ficha.querySelector(".boton--lima").addEventListener("click", function () {
    if (producto.tallas.length && !talla) { aviso.hidden = false; return; }
    Carrito.agregar(producto.id, cantidad, talla);
    Carrito.abrir();
  });

  // Sugerencias: 3 productos al azar (de cualquier tipo) distintos del actual
  const miniaturas = ficha.querySelector(".ficha__miniaturas");
  const otros = PRODUCTOS.filter(function (p) { return p.id !== producto.id; });
  for (let i = otros.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = otros[i]; otros[i] = otros[j]; otros[j] = tmp;
  }
  otros.slice(0, 3).forEach(function (p) {
    const a = LS.crear("a", "miniatura miniatura--" + p.tipo);
    a.href = LS.urlProducto(p.id);
    a.title = p.nombreCorto;
    const img = LS.crear("img");
    img.src = LS.raiz + p.imagen;
    img.alt = p.nombreCorto;
    a.appendChild(img);
    miniaturas.appendChild(a);
  });
})();
