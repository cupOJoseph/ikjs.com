const $ = (id) => document.getElementById(id);
let style = fromPreset(presets[0]),
  config,
  busy = false,
  tab = "studies",
  cursor = 0,
  generation = 0;
const mintButtons = [...document.querySelectorAll(".mint")];
const word = (n) =>
  BigInt.asUintN(256, BigInt(n)).toString(16).padStart(64, "0");
const encode = (s) =>
  keys
    .map((k) =>
      word(["ink", "paper"].includes(k) ? parseInt(s[k].slice(1), 16) : s[k]),
    )
    .join("");
const uri = (svg) =>
  "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
const valid = (s) => 4 * s.a ** 3 + 27 * s.b ** 2 !== 0;
function formula(s) {
  const term = (n, suffix) =>
    n === 0
      ? ""
      : (n < 0 ? " − " : " + ") +
        (suffix && Math.abs(n) === 1 ? "" : Math.abs(n)) +
        suffix;
  return "y² = x³" + term(s.a, "x") + term(s.b, "");
}
let mintPrice;
function priceLabel() {
  if (mintPrice === undefined) return "checking price…";
  if (mintPrice === 0n) return "free mint + gas";
  const decimals = (mintPrice % 10n**18n).toString().padStart(18, "0").replace(/0+$/, "");
  return (mintPrice / 10n**18n) + (decimals ? "." + decimals : "") + " ETH + gas";
}
let timer;
function message(text) {
  $("notice").textContent = text;
  clearTimeout(timer);
  timer = setTimeout(() => ($("notice").textContent = ""), 6500);
}
async function renderPng(s) {
  const size = 2048;
  const svg = render(s).replace("<svg ", `<svg width="${size}" height="${size}" `);
  const image = new Image();
  image.src = uri(svg);
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  canvas.getContext("2d").drawImage(image, 0, 0, size, size);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("PNG encoding failed");
  return blob;
}
$("downloadPng").onclick = async () => {
  const button = $("downloadPng");
  button.disabled = true;
  try {
    const blob = await renderPng(style);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "elliptic-contour.png";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  } catch {
    message("PNG export failed. Please try again.");
  } finally {
    button.disabled = false;
  }
};
for (const [id, [name, ...colors]] of [["Solid ink"], ...gradients].entries()) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = name;
  const swatch = document.createElement("i");
  swatch.style.background = colors.length ? "linear-gradient(100deg," + colors.join(",") + ")" : "var(--solid-ink)";
  button.prepend(swatch);
  button.onclick = () => { style.gradient = id; update(); };
  $("paints").append(button);
}
const controlKeys = [...keys, "startAngle"];
function update() {
  $("paints").style.setProperty("--solid-ink", style.ink);
  Array.from($("paints").children).forEach((button, id) =>
    button.setAttribute("aria-pressed", String(id === (style.gradient || 0)))
  );
  const src = uri(render(style));
  $("heroArt").src = $("preview").src = $("download").href = src;
  document
    .querySelectorAll(".formula")
    .forEach((el) => (el.textContent = formula(style)));
  for (const k of controlKeys) {
    const input = $(k);
    if (input.type === "checkbox") input.checked = style[k];
    else input.value = style[k];
    if ($(k + "Value")) $(k + "Value").value = style[k];
  }
  mintButtons.forEach((el) => {
    el.disabled = !config?.address || busy || !valid(style);
    el.textContent = busy
      ? "Mint pending…"
      : config?.local
        ? "Mint local edition ↗"
        : config?.address ? "Mint this curve ↗" : "Minting opens soon";
  });
  document
    .querySelectorAll(".network")
    .forEach(
      (el) =>
        (el.textContent = !valid(style)
          ? "Singular curve. Adjust a or b to mint."
          : config?.local
            ? "Local test chain · " + priceLabel()
            : config?.address
              ? (config.chainId === "0x1" ? "Ethereum mainnet" : "Chain " + parseInt(config.chainId, 16)) + " · " + priceLabel()
              : config?.chainId === "0x1" ? "Ethereum mainnet · awaiting collection deployment"
              : "Explore the studio and export your art while public minting is being set up."),
    );
}
for (const [k, label, min, max, group] of [
  ["a", "Coefficient a", -8, 8, "geometry"],
  ["b", "Coefficient b", -8, 8, "geometry"],
  ["layers", "Layers", 1, 36, "geometry"],
  ["startAngle", "Starting angle (°)", 0, 359, "geometry"],
  ["twist", "Layer step (°)", 0, 90, "geometry"],
  ["width", "Line width", 1, 8, "appearance"],
]) {
  const field = document.createElement("label");
  field.className = "slider";
  field.innerHTML =
    "<span>" +
    label +
    '</span><input type="range" id="' +
    k +
    '" min="' +
    min +
    '" max="' +
    max +
    '"><output id="' +
    k +
    'Value"></output>';
  $(group).append(field);
}
for (const k of controlKeys)
  $(k).oninput = (e) => {
    const el = e.target;
    style[k] =
      el.type === "checkbox"
        ? el.checked
        : el.type === "range"
          ? Number(el.value)
          : el.value;
    if (k === "ink") style.gradient = 0;
    update();
  };
$("random").onclick = () => {
  const pick = (n) => Math.floor(Math.random() * n);

  do {
    style.a = pick(17) - 8;
    style.b = pick(17) - 8;
  } while (!valid(style));
  const palettes = presets.map(fromPreset).filter(
    (s) => !s.axes && s.ink !== style.ink && s.paper !== style.paper
  );
  const palette = palettes[pick(palettes.length)];
  style.ink = palette.ink;
  style.paper = palette.paper;
  style.gradient = pick(gradients.length + 1);
  style.layers = pick(3) === 0 ? 1 + pick(3) : 4 + pick(33);
  style.twist = 1 + pick(59);
  style.mirror = true;
  style.startAngle = pick(360);
  update();
  addShuffle({ ...style });
};
async function addShuffle(snapshot) {
  const list = $("shuffledCards");
  const number = list.childElementCount + 1;
  const item = document.createElement("article");
  const preview = card("Shuffle #" + number, snapshot);
  const download = document.createElement("a");
  download.download = "elliptic-shuffle-" + number + ".png";
  download.textContent = "Preparing PNG…";
  item.append(preview, download);
  list.prepend(item);
  gallery("shuffles");
  list.scrollLeft = 0;
  try {
    const url = URL.createObjectURL(await renderPng(snapshot));
    preview.querySelector("img").src = url;
    download.href = url;
    download.textContent = "Download PNG ↓";
  } catch {
    download.textContent = "Open in studio to retry PNG export.";
  }
}
function card(name, s) {
  const btn = document.createElement("button");
  btn.className = "card";
  btn.setAttribute("aria-label", "Open " + name + " in studio");
  const img = new Image();
  img.src = uri(render(s));
  img.alt = "";
  const title = document.createElement("strong");
  title.textContent = name;
  const sub = document.createElement("span");
  sub.textContent = formula(s);
  btn.append(img, title, sub);
  btn.onclick = () => {
    style = { ...s };
    update();
    location.hash = "studio";
  };
  return btn;
}
async function rpc(method, params) {
  const json = await (
    await fetch(config.rpcUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    })
  ).json();
  if (json.error) throw Error(json.error.message);
  return json.result;
}
const call = (data) =>
  rpc("eth_call", [{ to: config.address, data }, "latest"]);
async function gallery(next, append = false) {
  tab = next;
  const version = ++generation;
  for (const k of ["studies", "shuffles", "editions"])
    $(k).setAttribute("aria-pressed", String(tab === k));
  if (!append) $("cards").replaceChildren();
  $("more").hidden = true;
  $("cards").hidden = tab === "shuffles";
  $("shuffledCards").hidden = tab !== "shuffles";
  if (tab === "shuffles") return;
  if (tab === "studies") {
    presets.forEach((row) => $("cards").append(card(row[0], fromPreset(row))));
    return;
  }
  if (!config?.address) {
    $("cards").textContent = "Minted editions will appear here once the collection is deployed.";
    return;
  }
  try {
    let id = append ? cursor : Number(BigInt(await call("0xa2309ff8")));
    if (id === 0 && version === generation)
      $("cards").textContent = "No editions yet. Mint the first curve.";
    for (let i = 0; id > 0 && i < 12; i++, id--) {
      const raw = await call("0xb2c60dc9" + word(id));
      if (version !== generation) return;
      const values = raw
        .slice(2)
        .match(/.{64}/g)
        .map((x) => BigInt("0x" + x));
      const s = Object.fromEntries(
        keys.map((k, j) => [
          k,
          j < 2
            ? Number(BigInt.asIntN(8, values[j]))
            : j < 5
              ? Number(values[j])
              : j < 7
                ? !!values[j]
                : "#" + values[j].toString(16).padStart(6, "0"),
        ]),
      );
      s.startAngle = Number(values[10] || 0n);
      s.gradient = Number(values[9] || 0n);
      $("cards").append(card("Edition #" + id, s));
    }
    if (version === generation) {
      cursor = id;
      $("more").hidden = id <= 0;
    }
  } catch (err) {
    if (version === generation) message("Gallery unavailable. " + err.message);
  }
}
$("shuffles").onclick = () => gallery("shuffles");
$("studies").onclick = () => gallery("studies");
$("editions").onclick = () => gallery("editions");
$("more").onclick = () => gallery("editions", true);
async function mint() {
  if (!config?.address)
    return message(
      "Preview mode. Run npm start in elliptic to mint on the local chain.",
    );
  if (busy || !valid(style)) return;
  busy = true;
  update();
  try {
    const data = style.startAngle ? "0x17cdd53b" + encode(style) + word(style.gradient) + word(style.startAngle)
      : style.gradient ? "0x0bd29e57" + encode(style) + word(style.gradient) : "0x716988f1" + encode(style);
    const previousPrice = mintPrice;
    mintPrice = BigInt(await call("0x6817c76c"));
    if (previousPrice !== mintPrice) return message("Mint price updated. Review the price and click mint again.");
    const value = "0x" + mintPrice.toString(16);
    let hash;
    if (config.local) {
      const response = await fetch("/local-mint", {
        method: "POST",
        headers: { "X-Mint-Value": value },
        body: data,
      });
      if (!response.ok) throw Error(await response.text());
      hash = (await response.json()).hash;
    } else {
      const wallet = window.ethereum;
      if (!wallet) throw Error("Open this page in an Ethereum wallet browser.");
      const [from] = await wallet.request({ method: "eth_requestAccounts" });
      if (
        BigInt(await wallet.request({ method: "eth_chainId" })) !==
        BigInt(config.chainId)
      )
        await wallet.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: config.chainId }],
        });
      hash = await wallet.request({
        method: "eth_sendTransaction",
        params: [{ from, to: config.address, data, value }],
      });
    }
    for (let i = 0; i < 120; i++) {
      const r = await rpc("eth_getTransactionReceipt", [hash]);
      if (r) {
        if (BigInt(r.status) !== 1n) throw Error("Transaction reverted.");
        message("Edition minted.");
        await gallery("editions");
        location.hash = "gallery";
        return;
      }
      await new Promise((done) => setTimeout(done, 1500));
    }
    message("Awaiting confirmation for " + hash);
  } catch (err) {
    message(err.message);
  } finally {
    busy = false;
    update();
  }
}
mintButtons.forEach((btn) => (btn.onclick = mint));
gallery("studies");
update();
if (location.protocol !== "file:")
  fetch("config.json")
    .then((r) => (r.ok ? r.json() : null))
    .then(async (c) => {
      config = c;
      if (config?.address) {
        try { mintPrice = BigInt(await call("0x6817c76c")); }
        catch { message("Mint price unavailable. Click mint to retry."); }
      }
      update();
      if (tab === "editions") gallery(tab);
    })
    .catch(() => {});
