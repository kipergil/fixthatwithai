(function () {
  var all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var one = function (s) { return document.querySelector(s); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Voicemail to quote */
  var text = one(".vm-text"), wave = one(".vm-wave"), play = one(".vm-play"), words = [], timer;
  for (var i = 0; i < 44; i++) {
    var bar = document.createElement("i");
    bar.style.height = Math.round(14 + 80 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.43))) + "%";
    wave.appendChild(bar);
  }
  // Wrap each word so the transcript can appear as if it were being spoken.
  (function wrap(node) {
    Array.prototype.slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 1) return wrap(n);
      var bits = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(function (t) {
        if (!t.trim()) return bits.appendChild(document.createTextNode(t));
        var s = document.createElement("span");
        s.className = "w"; s.textContent = t; words.push(s); bits.appendChild(s);
      });
      node.replaceChild(bits, n);
    });
  })(text);
  var bars = all("i", wave), picks = all(".pick", text), fills = all(".quote [data-fill]");

  function show(n) {
    words.forEach(function (w, k) { w.classList.toggle("todo", k >= n); });
    bars.forEach(function (b, k) { b.classList.toggle("todo", k / bars.length >= n / words.length); });
    var heard = {};
    picks.forEach(function (p) {
      var w = all(".w", p), done = !w[w.length - 1].classList.contains("todo");
      p.style.background = done ? "" : "transparent";
      p.style.color = done ? "" : "inherit";
      if (done) heard[p.dataset.hear] = 1;
    });
    var end = n >= words.length, qty = heard.four ? 4 : 3;
    fills.forEach(function (f) { f.classList.toggle("todo", !(heard[f.dataset.fill] || (f.dataset.fill === "end" && end))); });
    one("#q-qty").textContent = qty;
    one("#q-panels").textContent = "£" + qty * 65;
    one("#q-total").textContent = "£" + ((heard.three ? qty * 65 : 0) + (heard.post ? 85 : 0) + (end ? 40 : 0));
  }
  function run() {
    clearInterval(timer);
    var n = 0;
    show(0);
    timer = setInterval(function () { show(++n); if (n >= words.length) clearInterval(timer); }, 170);
  }
  play.addEventListener("click", function () { if (calm) show(words.length); else run(); });
  show(words.length);
  if (!calm && "IntersectionObserver" in window) {
    var seen = new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { seen.disconnect(); run(); }
    }, { threshold: 0.6 });
    seen.observe(text);
  }

  /* 2. Photo to job sheet */
  var finds = all(".find");
  function look(id) {
    finds.forEach(function (f) { f.setAttribute("aria-pressed", String(f.dataset.spot === id)); });
    all(".spot").forEach(function (s) { s.classList.toggle("on", s.id === id); });
  }
  finds.forEach(function (f) {
    f.addEventListener("click", function () { look(f.dataset.spot); });
    f.addEventListener("mouseenter", function () { look(f.dataset.spot); });
  });

  /* 3. Any language */
  var talk = {
    pl: ["Dzień dobry, czy mogą Państwo zrobić tort urodzinowy na sobotę? ", "Mój syn ma alergię na orzechy.", "Tak, możemy. W naszej kuchni używamy jednak orzechów, więc nie mogę obiecać, że tort będzie ich całkowicie pozbawiony. Czy możemy dziś porozmawiać o tym przez telefon?"],
    tr: ["Merhaba, cumartesi gününe doğum günü pastası yapabilir misiniz? ", "Oğlumun kuruyemiş alerjisi var.", "Evet, yapabiliriz. Ancak mutfağımızda kuruyemiş kullanıyoruz, bu yüzden pastanın tamamen kuruyemişsiz olacağına söz veremem. Bugün telefonda konuşabilir miyiz?"],
    es: ["Hola, ¿pueden hacer una tarta de cumpleaños para el sábado? ", "Mi hijo es alérgico a los frutos secos.", "Sí, podemos. Pero en nuestra cocina usamos frutos secos, así que no puedo prometer que la tarta esté totalmente libre de ellos. ¿Podemos hablarlo hoy por teléfono?"]
  };
  var langs = all(".langs button");
  langs.forEach(function (b) {
    b.addEventListener("click", function () {
      var t = talk[b.dataset.lang], msg = one("#t-in"), reply = one("#t-out");
      langs.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      msg.lang = reply.lang = b.dataset.lang;
      msg.firstChild.textContent = t[0];
      msg.lastChild.textContent = t[1];
      reply.textContent = t[2];
    });
  });
})();
