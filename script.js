function bindUI(adjust, freeze) {
  const slider = document.getElementById("amount"),
    pause = document.getElementById("pause"),
    fold = document.getElementById("fold"),
    bar = document.getElementById("controls");
  let stop = false;
  slider.oninput = () => {
    adjust(+slider.value / 100);
    document.querySelector("output").textContent = slider.value + "%";
  };
  pause.onclick = () => {
    stop = !stop;
    freeze(stop);
    pause.title = stop ? "Retomar" : "Pausar";
    pause.setAttribute("aria-label", pause.title);
    pause.textContent = stop ? "▶" : "Ⅱ";
  };
  fold.onclick = () => {
    bar.hidden = !bar.hidden;
    fold.setAttribute("aria-expanded", String(!bar.hidden));
    fold.textContent = bar.hidden ? "⌃" : "⌄";
    fold.title = bar.hidden ? "Mostrar controles" : "Ocultar controles";
    fold.setAttribute("aria-label", fold.title);
  };
  window.addEventListener("keydown", (e) => {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.code === "Space" && e.target.tagName !== "BUTTON") {
      e.preventDefault();
      pause.click();
    }
    if (e.code === "KeyH") fold.click();
  });
}

// Twist three linked lavender rings by dragging. Tap to change the weave and vary how tightly the strands wind.
("use strict");
(() => {
  const canvas = document.querySelector("#view"),
    g = canvas.getContext("2d", { alpha: false });
  const { PI, sin, cos, abs, sqrt, floor, hypot, max, min, atan2 } = Math,
    TAU = PI * 2;
  const frac = (x) => x - floor(x),
    rnd = (i) => frac(sin(i * 391.37 + 4.17) * 49531),
    lim = (x, a = 0, b = 1) => max(a, min(b, x));
  const hue = (h, l = 65, a = 1) => "hsla(" + h + ",96%," + l + "%," + a + ")";
  const colors = ["#51eeff", "#8e79ff", "#ff5da7", "#ffd46e", "#83ffd1"];
  let X,
    Y,
    scale,
    t = 0,
    dt = 0,
    s = 0.5,
    px = 0,
    py = 0,
    mx = 0,
    my = 0,
    down = false,
    active = false,
    burst = 0,
    clicks = 0,
    paused = false,
    frame,
    last,
    age = 0;
  const keys = new Set(),
    state = {};
  function dot(x, y, r, c) {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
  }
  function line(a, b, x, y, c, w = 1) {
    g.beginPath();
    g.moveTo(a, b);
    g.lineTo(x, y);
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke();
  }

  function halo(x, y, r, c) {
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, c);
    grad.addColorStop(1, "transparent");
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function spark(x, y, r, c) {
    halo(x, y, r * 4, c);
    dot(x, y, r, c);
    dot(x, y, r * 0.43, "white");
  }

  function sky(a = "#111337", b = "#020411") {
    let fill = g.createLinearGradient(0, -Y, 0, Y);
    fill.addColorStop(0, a);
    fill.addColorStop(1, b);
    g.fillStyle = fill;
    g.fillRect(-X, -Y, X * 2, Y * 2);
  }
  function stars(n = 450) {
    for (let i = 0; i < n; i++) {
      let x = X * (2 * rnd(i) - 1),
        y = Y * (2 * rnd(i + 389) - 1),
        r = 1 + 1.8 * rnd(i + 47) ** 6;
      g.globalAlpha = 0.5 + 0.32 * sin(t * 1.4 + i);
      g.fillStyle = i % 3 ? "#c4dcff" : "#f9fbff";
      g.fillRect(x, y, r, r);
      if (i % 47 === 0) {
        line(x - 5, y, x + 5, y, "#bef0ff");
        line(x, y - 5, x, y + 5, "#bef0ff");
      }
    }
    g.globalAlpha = 1;
  }
  function text(str, x, y, size, c, align = "center", font = "monospace") {
    g.font = "bold " + size + "px " + font;
    g.textAlign = align;
    g.fillStyle = c;
    g.fillText(str, x, y);
  }
  function scene() {
    sky("#090521", "#160c32");
    stars(370);
    halo(0, 0, 520, "#7131f338");
    g.rotate(t * 0.16 + clicks * 0.42);
    function point(i, j) {
      let a = (i / 212) * TAU,
        tilt = (j * TAU) / 3 + t * 0.31,
        twist = (2 + floor(s * 8)) * a + t * 1.25;
      let r = 241 + 109 * cos(twist + tilt),
        x = r * cos(a),
        y = r * sin(a),
        z = 135 * sin(twist + tilt);
      let b = (px / X) * 2 + 0.72,
        c = py / Y + 0.45;
      return [x * cos(b) + z * sin(b), y * cos(c) + (x * sin(b) - z * cos(b)) * sin(c)];
    }
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 212; i++) {
        const p = point(i, j),
          q = point(i + 1, j);
        line(...p, ...q, hue(181 + j * 49, 79), 3.5);
        line(...p, ...point(i + 17 + (clicks % 5) * 6, (j + 1) % 3), hue(208 + j * 32, 76, 0.38), 1.3);
        if (i % 18 === 0) spark(...p, 4, colors[j]);
      }
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const d = min(devicePixelRatio || 1, 2, sqrt(3000000 / (w * h)));
    canvas.width = Math.round(w * d);
    canvas.height = Math.round(h * d);
    scale = min(w, h) / 1000;
    X = w / (2 * scale);
    Y = h / (2 * scale);
    paint(0);
  }
  function paint(delta) {
    dt = delta;
    t += dt;
    age += dt;
    burst = max(0, burst - dt * 1.15);
    if (!down && age > 3) active = false;
    px += ((active ? mx : 0) - px) * (1 - Math.exp(-dt * 10));
    py += ((active ? my : 0) - py) * (1 - Math.exp(-dt * 10));
    g.save();
    g.setTransform(
      canvas.width / (2 * X),
      0,
      0,
      canvas.height / (2 * Y),
      canvas.width / 2,
      canvas.height / 2,
    );
    g.lineCap = "round";
    g.lineJoin = "round";
    scene();
    g.restore();
  }
  function tick(now) {
    if (now - last >= 15) {
      paint(min(0.05, (now - last) / 1000));
      last = now;
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = performance.now();
    if (!paused && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function locate(e) {
    mx = e.clientX / scale - X;
    my = e.clientY / scale - Y;
    active = true;
    age = 0;
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    locate(e);
    down = true;
    burst = 1;
    clicks++;
  };
  canvas.onpointermove = locate;
  canvas.onlostpointercapture =
    canvas.onpointercancel =
    canvas.onpointerup =
      () => {
        down = false;
      };
  window.addEventListener("blur", () => {
    down = false;
    keys.clear();
  });
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("keydown", (e) => keys.add(e.key));
  window.addEventListener("keyup", (e) => keys.delete(e.key));
  window.addEventListener("resize", resize);
  bindUI(
    (value) => {
      s = value;
      if (paused) paint(0);
    },
    (stop) => {
      paused = stop;
      sync();
    },
  );
  resize();
  sync();
})();
