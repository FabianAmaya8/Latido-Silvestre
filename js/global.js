/*
  LATIDO SILVESTRE · global.js
  Comportamiento compartido: utilidades, menús, ventanas emergentes,
  buscador, tarjetas "Ver más…" y pantalla de carga.
  Requiere (antes): datos/productos.js y datos/especies.js
*/
const LS = (function () {
  "use strict";

  // Prefijo hasta la raíz del proyecto: "" en inicio.html, "../" en paginas/
  const raiz = document.body.dataset.raiz || "";

  function formatearPrecio(valor) {
    return "$" + valor.toLocaleString("es-CO").replace(/,/g, ".") + " COP";
  }

  function normalizar(texto) {
    return texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  function buscarProducto(id) {
    return PRODUCTOS.find(function (p) { return p.id === id; });
  }

  function urlProducto(id) {
    return raiz + "paginas/producto.html?id=" + encodeURIComponent(id);
  }

  function urlEspecie(id) {
    return raiz + "paginas/conocelos.html#" + encodeURIComponent(id);
  }

  function crear(etiqueta, clase, texto) {
    const el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    if (texto !== undefined) el.textContent = texto;
    return el;
  }

  // Tarjeta de producto (Adopta y Catálogo): imagen, nombre y precio; enlaza a su ficha
  // usarImagenFicha: muestra la foto de la ficha en lugar de la de tarjeta (Catálogo, peluches)
  function tarjetaProducto(p, usarImagenFicha) {
    const a = crear("a", "tarjeta-producto");
    a.href = urlProducto(p.id);
    const img = crear("img", "tarjeta-producto__imagen");
    img.src = raiz + (usarImagenFicha ? p.imagen : (p.imagenTarjeta || p.imagen));
    img.alt = p.nombre;
    img.loading = "lazy";
    a.append(img, crear("h3", "tarjeta-producto__nombre", p.nombreCorto), crear("p", "tarjeta-producto__precio", formatearPrecio(p.precio)));
    return a;
  }

  return { raiz: raiz, formatearPrecio: formatearPrecio, normalizar: normalizar,
           buscarProducto: buscarProducto, urlProducto: urlProducto, urlEspecie: urlEspecie,
           crear: crear, tarjetaProducto: tarjetaProducto };
})();

(function () {
  "use strict";

  const velo = document.querySelector(".velo");

  // Activa las transiciones después del primer pintado
  requestAnimationFrame(function () { requestAnimationFrame(function () { document.body.classList.add("listo"); }); });

  /* ---------- Velo y cierre general ---------- */
  function hayAlgoAbierto() {
    return document.querySelector(".ventana.abierta, .carrito.abierto, .menu-lateral.abierto");
  }
  function actualizarVelo() {
    const abierto = hayAlgoAbierto();
    if (velo) velo.classList.toggle("visible", !!abierto);
    document.body.classList.toggle("sin-scroll", !!abierto);
  }
  function cerrarTodo() {
    document.querySelectorAll(".ventana.abierta, .carrito.abierto, .menu-lateral.abierto")
      .forEach(function (el) { el.classList.remove("abierta", "abierto"); });
    cerrarDesplegable();
    actualizarVelo();
  }
  window.LSPaneles = { actualizarVelo: actualizarVelo, cerrarTodo: cerrarTodo };

  if (velo) velo.addEventListener("click", cerrarTodo);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") cerrarTodo(); });

  /* ---------- Ventanas emergentes ---------- */
  document.querySelectorAll("[data-abrir-ventana]").forEach(function (boton) {
    boton.addEventListener("click", function (e) {
      e.preventDefault();
      const ventana = document.getElementById(boton.dataset.abrirVentana);
      if (!ventana) return;
      cerrarTodo();
      ventana.classList.add("abierta");
      actualizarVelo();
      const primerCampo = ventana.querySelector("input, textarea");
      if (primerCampo) setTimeout(function () { primerCampo.focus(); }, 250);
    });
  });
  document.querySelectorAll(".ventana__cerrar").forEach(function (boton) {
    boton.addEventListener("click", cerrarTodo);
  });

  // Formularios: solo alerta de agradecimiento (no hay servidor)
  document.querySelectorAll("form[data-mensaje]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.dataset.requiereMonto !== undefined) {
        const monto = form.querySelector(".monto.seleccionado");
        const otro = form.querySelector("[name='otra-cantidad']");
        if (!monto && !(otro && otro.value.trim())) {
          alert("Selecciona o escribe el valor de tu donación.");
          return;
        }
      }
      alert(form.dataset.mensaje);
      form.reset();
      form.querySelectorAll(".monto.seleccionado").forEach(function (m) { m.classList.remove("seleccionado"); });
      cerrarTodo();
    });
  });

  // Montos de donación
  document.querySelectorAll(".montos").forEach(function (grupo) {
    const form = grupo.closest("form");
    const otro = form ? form.querySelector("[name='otra-cantidad']") : null;
    grupo.addEventListener("click", function (e) {
      const monto = e.target.closest(".monto");
      if (!monto) return;
      grupo.querySelectorAll(".monto").forEach(function (m) { m.classList.toggle("seleccionado", m === monto); });
      if (otro) otro.value = "";
    });
    if (otro) otro.addEventListener("input", function () {
      grupo.querySelectorAll(".monto").forEach(function (m) { m.classList.remove("seleccionado"); });
    });
  });

  /* ---------- Menú desplegable (escritorio) ---------- */
  const desplegable = document.querySelector(".menu-desplegable");
  const botonDesplegable = document.querySelector(".buscador__boton-menu");
  function cerrarDesplegable() {
    if (desplegable) desplegable.hidden = true;
    if (botonDesplegable) botonDesplegable.setAttribute("aria-expanded", "false");
  }
  if (desplegable && botonDesplegable) {
    botonDesplegable.addEventListener("click", function (e) {
      e.stopPropagation();
      const abrir = desplegable.hidden;
      desplegable.hidden = !abrir;
      botonDesplegable.setAttribute("aria-expanded", String(abrir));
    });
    document.addEventListener("click", function (e) {
      if (!desplegable.hidden && !desplegable.contains(e.target)) cerrarDesplegable();
    });
  }

  /* ---------- Menú lateral (móvil) ---------- */
  const menuLateral = document.querySelector(".menu-lateral");
  const botonMenuMovil = document.querySelector(".encabezado__menu-movil");
  if (menuLateral && botonMenuMovil) {
    botonMenuMovil.addEventListener("click", function () {
      const abrir = !menuLateral.classList.contains("abierto");
      cerrarTodo();
      if (abrir) menuLateral.classList.add("abierto");
      botonMenuMovil.setAttribute("aria-expanded", String(abrir));
      actualizarVelo();
      if (abrir) { const campo = menuLateral.querySelector(".buscador__campo"); if (campo) setTimeout(function () { campo.focus({ preventScroll: true }); }, 300); }
    });
    const cerrarMenu = menuLateral.querySelector(".menu-lateral__cerrar");
    if (cerrarMenu) cerrarMenu.addEventListener("click", function () {
      cerrarTodo();
      botonMenuMovil.setAttribute("aria-expanded", "false");
      botonMenuMovil.focus();
    });
  }

  /* ---------- Buscador (productos y especies) ---------- */
  document.querySelectorAll(".buscador").forEach(function (buscador) {
    const campo = buscador.querySelector(".buscador__campo");
    const lista = buscador.querySelector(".buscador__resultados");
    const botonBuscar = buscador.querySelector(".buscador__boton-buscar");
    if (!campo || !lista) return;

    function resultados(texto) {
      const q = LS.normalizar(texto.trim());
      if (!q) return [];
      const productos = PRODUCTOS.filter(function (p) {
        return LS.normalizar(p.nombre + " " + p.tipo).indexOf(q) !== -1;
      }).map(function (p) {
        return { titulo: p.nombre, subtitulo: "Producto · " + LS.formatearPrecio(p.precio), url: LS.urlProducto(p.id), imagen: LS.raiz + p.imagen };
      });
      const especies = ESPECIES.filter(function (s) {
        return LS.normalizar(s.nombre).indexOf(q) !== -1;
      }).map(function (s) {
        return { titulo: s.nombre, subtitulo: "Especie · Conócelos", url: LS.urlEspecie(s.id), imagen: LS.raiz + s.imagen };
      });
      return especies.concat(productos).slice(0, 8);
    }

    function pintar() {
      const items = resultados(campo.value);
      lista.replaceChildren();
      if (!campo.value.trim()) { lista.hidden = true; return; }
      if (!items.length) {
        lista.appendChild(LS.crear("p", "buscador__vacio", "Sin resultados para “" + campo.value.trim() + "”"));
      }
      items.forEach(function (item) {
        const a = LS.crear("a", "buscador__resultado");
        a.href = item.url;
        const img = document.createElement("img");
        img.src = item.imagen; img.alt = "";
        const texto = LS.crear("span", "", item.titulo);
        texto.appendChild(LS.crear("small", "", item.subtitulo));
        a.append(img, texto);
        lista.appendChild(a);
      });
      lista.hidden = false;
    }

    campo.addEventListener("input", pintar);
    campo.addEventListener("focus", pintar);
    campo.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        const primero = lista.querySelector("a");
        if (primero) window.location.href = primero.href;
      }
    });
    if (botonBuscar) botonBuscar.addEventListener("click", function () {
      const primero = lista.querySelector("a");
      if (primero) window.location.href = primero.href; else campo.focus();
    });
    document.addEventListener("click", function (e) {
      if (!buscador.contains(e.target)) lista.hidden = true;
    });
  });

  /* ---------- Tarjetas desplegables ("Ver más…") ---------- */
  document.querySelectorAll("[data-desplegar]").forEach(function (boton) {
    boton.addEventListener("click", function (e) {
      e.preventDefault();
      const tarjeta = boton.closest(".desplegable");
      if (!tarjeta) return;
      const abierta = tarjeta.classList.toggle("desplegada");
      boton.setAttribute("aria-expanded", String(abierta));
    });
  });

  /* ---------- Pantalla de carga (solo la primera vez por sesión) ---------- */
  const carga = document.querySelector(".carga");
  if (carga) {
    let vista = false;
    try { vista = sessionStorage.getItem("latido-carga-vista") === "1"; } catch (e) { /* sin almacenamiento */ }
    if (vista) {
      carga.remove();
    } else {
      try { sessionStorage.setItem("latido-carga-vista", "1"); } catch (e) { /* sin almacenamiento */ }
      setTimeout(function () {
        carga.classList.add("oculta");
        setTimeout(function () { carga.remove(); }, 600);
      }, 1500);
    }
  }
})();
