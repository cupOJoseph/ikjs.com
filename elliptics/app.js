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
// Elliptics.sol assigns editions in order. Studio settings never enter calldata.
const selectors = {
  mint: "0x1249c58b",       // mint()
  artwork: "0x54682d72",    // artwork(uint256)
  price: "0x6817c76c",      // mintPrice()
  minted: "0xa2309ff8",     // totalMinted()
  cap: "0x32cb6b0c",        // MAX_SUPPLY()
};
const supply = 256;
const uri = (svg) =>
  "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
function formula(s) {
  const term = (n, suffix) =>
    n === 0
      ? ""
      : (n < 0 ? " − " : " + ") +
        (suffix && Math.abs(n) === 1 ? "" : Math.abs(n)) +
        suffix;
  return "y² = x³" + term(s.a, "x") + term(s.b, "");
}
let mintPrice, totalMinted;
let checking = false;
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
  updateMint();
}
function updateMint() {
  const soldOut = totalMinted === supply;
  let label = "Minting opens soon";
  let status = "Ethereum mainnet · awaiting collection deployment";
  if (config?.address) {
    label = busy ? "Mint pending…" : soldOut ? "Sold out" : checking ? "Checking mint…"
      : mintPrice === undefined ? "Retry mint info" : "Mint next edition ↗";
    const network = config.local ? "Local test chain" : "Ethereum mainnet";
    const count = totalMinted === undefined ? "" : " · " + totalMinted + " of " + supply + " minted";
    status = network + count;
    if (!soldOut) status += " · " + (mintPrice === undefined && !checking ? "Mint info unavailable" : priceLabel());
  }
  for (const button of mintButtons) {
    button.disabled = !config?.address || checking || busy || soldOut;
    button.textContent = label;
  }
  document.querySelectorAll(".network").forEach((el) => (el.textContent = status));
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
  const draw = (_, n) => Math.floor(Math.random() * n);
  let next;
  do {
    next = generateStyle(draw);
  } while (next.paper === style.paper);
  style = next;
  style.axes = false;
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
async function readSupply() {
  const count = BigInt(await call(selectors.minted));
  if (count > BigInt(supply)) throw Error("Unexpected collection size.");
  return Number(count);
}
async function refreshMint() {
  checking = true;
  updateMint();
  try {
    const [chain, cap, price, count] = await Promise.all([
      rpc("eth_chainId", []), call(selectors.cap), call(selectors.price), readSupply(),
    ]);
    if (BigInt(chain) !== BigInt(config.chainId) || BigInt(cap) !== BigInt(supply))
      throw Error("Collection or network mismatch.");
    mintPrice = BigInt(price);
    totalMinted = count;
  } catch (error) {
    mintPrice = undefined;
    throw error;
  } finally {
    checking = false;
    updateMint();
  }
}
async function artwork(id) {
  const raw = await call(selectors.artwork + word(id));
  // Eight static Style fields, then gradient and startAngle. Axes are studio-only.
  if (!/^0x[0-9a-f]{640}$/i.test(raw)) throw Error("Unexpected artwork data.");
  const v = raw.slice(2).match(/.{64}/g).map((x) => BigInt("0x" + x));
  return {
    a: Number(BigInt.asIntN(8, v[0])), b: Number(BigInt.asIntN(8, v[1])),
    layers: Number(v[2]), twist: Number(v[3]), width: Number(v[4]),
    mirror: v[5] !== 0n, axes: false,
    ink: "#" + v[6].toString(16).padStart(6, "0"),
    paper: "#" + v[7].toString(16).padStart(6, "0"),
    gradient: Number(v[8]), startAngle: Number(v[9]),
  };
}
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
    let id = append ? cursor : await readSupply();
    if (version !== generation) return;
    if (!append) {
      totalMinted = id;
      updateMint();
    }
    if (id === 0)
      $("cards").textContent = "No editions yet. Mint the first curve.";
    for (let i = 0; id > 0 && i < 12; i++, id--) {
      const s = await artwork(id);
      if (version !== generation) return;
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
  if (!config?.address || busy || checking || totalMinted === supply) return;
  const previousPrice = mintPrice;
  try {
    await refreshMint();
  } catch (err) {
    return message("Unable to verify mint details. " + err.message);
  }
  if (totalMinted === supply || previousPrice === undefined) return;
  if (previousPrice !== mintPrice) return message("Mint price updated. Review the price and click mint again.");
  busy = true;
  updateMint();
  try {
    const data = selectors.mint;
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
      const onNetwork = async () =>
        BigInt(await wallet.request({ method: "eth_chainId" })) === BigInt(config.chainId);
      if (!(await onNetwork())) {
        await wallet.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: config.chainId }],
        });
        if (!(await onNetwork())) throw Error("Switch your wallet to Ethereum mainnet.");
      }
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
    updateMint();
  }
}
mintButtons.forEach((btn) => (btn.onclick = mint));
gallery("studies");
update();
if (location.protocol !== "file:")
  fetch("config.json", { cache: "no-store" })
    .then((r) => {
      if (!r.ok) throw Error("Collection configuration unavailable.");
      return r.json();
    })
    .then(async (c) => {
      if (c.address && (!/^0x[0-9a-f]{40}$/i.test(c.address) || BigInt(c.address) === 0n ||
          (!c.local && c.chainId !== "0x1"))) throw Error("Invalid collection configuration.");
      config = c;
      if (config.address) await refreshMint();
      else updateMint();
      if (tab === "editions") gallery(tab);
    })
    .catch((err) => message(err.message));
