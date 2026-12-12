// Merge the small curated list by FDC id. A result expands to a food only on demand.
const familiar = new Set(Object.keys(foods));
const preferred = new Set([
  "173468",
  "167902",
  "174030",
  "174928",
  "170416",
  "168604",
  "169985",
  "170172",
  "172442",
  "UK13-657",
  "UK11-905",
  "167818",
  "167853",
  "168238",
  "170859",
  "170931",
  "171413",
  "171705",
  "175203",
  "173757",
  "172421",
]);
const spanishIds = {};
for (const [term, [code, name, brand, k, cat, quantity, img]] of Object.entries(
  spanishBrands,
)) {
  const id = "p" + code,
    liquid = cat === 28;
  spanishIds[term] = id;
  foods[id] = {
    id,
    n: (liquid ? term : name) + " · " + brand,
    original: name,
    cat: familiesES[cat],
    icon: foodIcons[cat],
    source: "Open Food Facts · " + code,
    k,
    value: k,
    basis: liquid ? "100 ml" : "100 g",
    u: liquid ? { ml: 1 } : { g: 1 },
    quantity,
    img: /^https:\/\/images\.openfoodfacts\.org\//.test(img) ? img : null,
    alias: term,
  };
}
function foodById(id) {
  const data = library[id];
  if (!data) return foods[id];
  const [n, original, k, cat, src, u] = data;
  return {
    id: String(id),
    n,
    original,
    k,
    cat: familiesES[cat],
    source: (src === "CoFID" ? "CoFID 2021 " : "USDA " + src + " ") + id,
    u,
    icon: foods[id]?.icon || foodIcons[cat],
  };
}
for (const id of familiar) foods[id] = foodById(id);
function cleanName(s) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\b(judias?|frijoles?|frijol|alubias?)\b/g, "alubia")
    .replace(/\b(molida|picado)\b/g, "picada")
    .replace(/\b(bacon|beicon)\b/g, "beicon")
    .replace(/\b(chanchos?|puerco)\b/g, "cerdo")
    .replace(
      /\b(lentejas|garbanzos|patatas|tomates|huevos|cebollas|pimientos)\b/g,
      (m) => m.slice(0, -1),
    )
    .trim();
}
const subRules = [
  ["Carne picada", /picad|ground (pork|beef)/],
  ["Casquería", /higado|rinon|manitas|casqueria|lengua/],
  ["Lomo y chuletas", /lomo|solomillo|chuleta/],
  ["Conservas", /conserva|escurrid|en aceite|al natural/],
  ["Congelados", /congelad/],
  ["Quesos", /queso|feta|mozzarella|ricotta/],
  ["Leche y yogur", /leche|yogur|kefir/],
  ["Hojas y brotes", /lechuga|espinaca|col |brotes|acelga/],
  ["Raíces y tubérculos", /patata|zanahoria|boniato|yuca|name |rabano/],
  ["Setas", /seta|champi|hongo/],
  ["Marisco", /molusco|crustaceo|gamba|mejillon|almeja/],
  ["Panes", /\bpan\b|tostada/],
  ["Arroz", /arroz/],
  ["Café e infusiones", /cafe|\bte\b|infusion/],
  ["Crudos", /crudo|cruda/],
  ["Cocinados", /cocid|hervid|asad|plancha|frit|horno/],
  ["Secos", /sec[oa]|deshidrat/],
];
function entry(x) {
  const text = cleanName(x.n + " " + (x.alias || ""));
  const sub = subRules.find((r) => r[1].test(text))?.[0] || "Otros";
  const rank = preferred.has(x.id) ? 0 : familiar.has(x.id) || x.alias ? 1 : 2;
  return { id: x.id, cat: x.cat, sub, text, rank };
}
let foodIndex;
function makeIndex() {
  return [...Object.keys(library), ...Object.values(spanishIds)]
    .map((id) => entry(foodById(id)))
    .sort((a, b) => a.rank - b.rank);
}
function catalogList(db) {
  if (!foodIndex) foodIndex = makeIndex();
  const custom = Object.values(db.products);
  const top = [
    ...new Set(
      [...db.fav, ...db.recent, ...custom]
        .filter((x) => !x.parts)
        .map((x) => x.id),
    ),
  ];
  const byId = new Map(foodIndex.map((x) => [x.id, x]));
  for (const x of custom) byId.set(x.id, entry(x));
  return [
    ...top.map((id) => byId.get(id)).filter(Boolean),
    ...Array.from(byId.values()).filter((x) => !top.includes(x.id)),
  ];
}
function searchIndex(all, query, cat, sub) {
  const q = cleanName(query);
  const terms = q
    .split(" ")
    .filter(
      (t) =>
        t &&
        !["de", "del", "la", "el", "con"].includes(t) &&
        !(t === "carne" && q.includes("picada")),
    );
  const matches = all.filter(
    (x) =>
      (cat === "Todas" || x.cat === cat) &&
      (sub === "Todas" || x.sub === sub) &&
      terms.every((t) => x.text.startsWith(t) || x.text.includes(" " + t)),
  );
  if (!q) return matches;
  const exact = [],
    prefix = [],
    rest = [];
  for (const x of matches) {
    if (x.text === q && x.rank < 2) exact.push(x);
    else if (x.text.startsWith(q + " ") && x.rank < 2) prefix.push(x);
    else rest.push(x);
  }
  return [...exact, ...prefix, ...rest];
}
