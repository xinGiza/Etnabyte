const $ = (selector) => document.querySelector(selector);
const home = $("#home"),
  intro = $(".intro"),
  motion = matchMedia("(prefers-reduced-motion: reduce)");
const games = [
  {
    title: "SILVARN",
    logo: "silvarn",
    text: $(".intro p").textContent,
    steam: $(".primary").href,
    trailer: $(".trailer").href,
  },
  {
    title: "The Deathmind",
    logo: "deathmind",
    text: "Your wife has vanished. In a forgotten village, every clue calls another memory into question.",
    steam: "https://store.steampowered.com/app/3850620/The_Deathmind/",
    trailer: "https://www.youtube.com/watch?v=qvfDJ7DVREs",
  },
];
function links(container, game) {
  container.querySelector(".primary").href = game.steam;
  container.querySelector(".trailer").href = game.trailer;
}
let current = 0;
function changeGame() {
  current = 1 - current;
  const game = games[current];
  home.classList.toggle("second", !!current);
  $("h1 img").src = "assets/" + game.logo + ".webp";
  $("h1 img").alt = game.title;
  $(".intro p").textContent = game.text;
  $(".controls b").textContent = "0" + (current + 1);
  links(intro, game);
  if (!motion.matches)
    intro.animate(
      [
        { opacity: 0, transform: "translateY(12px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 500 },
    );
}
document
  .querySelectorAll(".controls .switch button")
  .forEach((button) => (button.onclick = changeGame));
const dialog = $("dialog");
let browse;
$(".close").onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
dialog.onkeydown = (e) => {
  if (e.key === "ArrowLeft") browse(-1);
  if (e.key === "ArrowRight") browse(1);
};
document
  .querySelectorAll("dialog .switch button")
  .forEach((button, i) => (button.onclick = () => browse(i ? 1 : -1)));
document.querySelectorAll("article").forEach((article, id) => {
  const actions = $(".intro .actions").cloneNode(true);
  links(actions, games[id]);
  article.firstElementChild.append(actions);
  const gallery = document.createElement("div");
  gallery.className = "gallery";
  article.append(gallery);
  let selected = 0;
  const buttons = Array.from({ length: 6 }, (_, i) => {
    const button = document.createElement("button"),
      image = new Image();
    image.alt = games[id].title + " screenshot " + i;
    image.loading = "lazy";
    if (i) image.src = "assets/game" + id + "-" + i + ".webp";
    button.append(image);
    gallery.append(button);
    button.onclick = () => {
      if (i) select(i - 1);
      else {
        browse = (step) => select((selected + step + 5) % 5);
        select(selected);
        dialog.showModal();
      }
    };
    return button;
  });
  function select(index) {
    selected = index;
    const image = buttons[index + 1].firstChild;
    for (const target of [buttons[0].firstChild, $("dialog img")]) {
      target.src = image.src;
      target.alt = image.alt;
    }
    buttons[0].setAttribute("aria-label", "Enlarge " + image.alt);
    buttons
      .slice(1)
      .forEach((b, i) => b.setAttribute("aria-pressed", i === index));
    $("dialog span").textContent = index + 1 + " / 5";
  }
  select(0);
});
const figure = $(".figure"),
  forest = $(".forest"),
  village = $(".village"),
  canvas = $("canvas"),
  ctx = canvas.getContext("2d");
const dust = Array.from({ length: 90 }, () => [
  Math.random(),
  Math.random(),
  Math.random(),
]);
let x = 0,
  y = 0,
  tx = 0,
  ty = 0,
  frame = 0;
function resize() {
  canvas.width = home.clientWidth;
  canvas.height = home.clientHeight;
}
resize();
window.addEventListener("resize", resize);
document.documentElement.onpointermove = (e) => {
  tx = (e.clientX / innerWidth) * 2 - 1;
  ty = (e.clientY / innerHeight) * 2 - 1;
};
document.documentElement.onpointerleave = () => {
  tx = ty = 0;
};
function render(time) {
  frame = 0;
  if (motion.matches) return start();
  if (scrollY >= home.offsetHeight || document.hidden) return;
  const w = canvas.width,
    h = canvas.height,
    s = scrollY / h;
  x += (tx - x) * 0.065;
  y += (ty - y) * 0.065;
  const offset = x * w * 0.036 + Math.sin(s * 5) * w * 0.105;
  figure.style.transform =
    "translate3d(calc(-50% + " +
    offset +
    "px)," +
    (y * 14 + scrollY * 0.22) +
    "px,0) perspective(1100px) rotateY(" +
    (-x * 11 + s * 12) +
    "deg) rotateX(" +
    y * 4 +
    "deg) scale(" +
    (1 + s * 0.19) +
    ")";
  forest.style.transform = village.style.transform =
    "translate3d(" +
    -x * 16 +
    "px," +
    (-y * 12 + scrollY * 0.035) +
    "px,0) scale(" +
    (1 + s * 0.12) +
    ")";
  ctx.clearRect(0, 0, w, h);
  for (const [a, b, z] of dust) {
    const px = a * w + Math.sin(time * 0.0005 + a * 100) * 22 + x * z * 65,
      py = h * (1 - ((b + time * 0.000033 * (z + 0.25)) % 1));
    ctx.fillStyle = "rgba(255,105,69," + (0.4 + z * 0.55) + ")";
    ctx.fillRect(px, py, z * 2.5, z * 3.8);
  }
  frame = requestAnimationFrame(render);
}
function start() {
  if (motion.matches) {
    figure.style.transform =
      forest.style.transform =
      village.style.transform =
        "";
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  } else if (!frame) frame = requestAnimationFrame(render);
}
window.addEventListener("scroll", start, { passive: true });
document.addEventListener("visibilitychange", start);
motion.addEventListener("change", start);
start();
let audio;
const sound = $("#sound");
sound.onclick = async () => {
  if (!audio) {
    audio = new AudioContext();
    const gain = audio.createGain();
    gain.gain.value = 0.019;
    gain.connect(audio.destination);
    for (const hz of [55, 55.34, 82.4, 110, 164.9]) {
      const osc = audio.createOscillator();
      osc.frequency.value = hz;
      osc.connect(gain);
      osc.start();
    }
  }
  const enabled = sound.getAttribute("aria-pressed") !== "true";
  if (enabled) await audio.resume();
  else await audio.suspend();
  sound.setAttribute("aria-pressed", enabled);
  sound.lastChild.textContent = enabled ? "Sound on" : "Sound off";
};
