/*
  LATIDO SILVESTRE · inicio.js
  Carrusel "Explora y aprende": tarjeta central + anterior y siguiente.
  - Avanza solo cada 4 s (decisión 5.4); se detiene con el cursor encima.
  - Clic en una tarjeta lateral: pasa al centro. Clic en la central: abre su página.
*/
(function () {
  "use strict";

  const carrusel = document.querySelector(".carrusel");
  if (!carrusel) return;
  const tarjetas = Array.from(carrusel.querySelectorAll(".carrusel__tarjeta"));
  const total = tarjetas.length;
  let actual = 0;
  let temporizador = null;

  function mostrar(indice) {
    actual = (indice + total) % total;
    tarjetas.forEach(function (t, i) {
      t.classList.remove("actual", "anterior", "siguiente");
      if (i === actual) t.classList.add("actual");
      else if (i === (actual - 1 + total) % total) t.classList.add("anterior");
      else if (i === (actual + 1) % total) t.classList.add("siguiente");
      t.setAttribute("aria-hidden", String(i !== actual));
      t.tabIndex = i === actual ? 0 : -1;
    });
  }

  function iniciar() {
    detener();
    temporizador = setInterval(function () { mostrar(actual + 1); }, 4000);
  }
  function detener() {
    if (temporizador) clearInterval(temporizador);
    temporizador = null;
  }

  tarjetas.forEach(function (t, i) {
    t.addEventListener("click", function (e) {
      if (i !== actual) {
        e.preventDefault();
        mostrar(i);
        iniciar();
      }
    });
  });

  carrusel.addEventListener("mouseenter", detener);
  carrusel.addEventListener("mouseleave", iniciar);
  carrusel.addEventListener("focusin", detener);
  carrusel.addEventListener("focusout", iniciar);

  mostrar(0);
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) iniciar();
})();
