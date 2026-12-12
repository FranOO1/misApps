const $ = (id) => document.getElementById(id),
  main = document.querySelector("main"),
  foot = document.querySelector("footer");
const db = JSON.parse(localStorage.dieta || "null") || {
  days: {},
  weights: {},
  recipes: {},
  products: {},
  units: {},
  fav: [],
  recent: [],
};
function save() {
  localStorage.dieta = JSON.stringify(db);
}
const copy = (x) => JSON.parse(JSON.stringify(x)),
  esc = (x) =>
    String(x ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;");
const num = (x) => Number(String(x).replace(",", ".")),
  fmt = (x) => x.toLocaleString("de-DE", { maximumFractionDigits: 2 }),
  cal = (x) => fmt(Math.round(x)) + " kcal";
function date(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
function shift(s, i) {
  let d = new Date(s + "T12:00");
  d.setDate(d.getDate() + i);
  return date(d);
}
const pretty = (s) =>
  new Date(s + "T12:00").toLocaleDateString("es", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
let opened = date(),
  day = opened,
  tab = 0,
  stack = [],
  events = [],
  mine = false,
  weekDay = day;
function event(fn, type = "click") {
  return " on" + type + '="events[' + (events.push(fn) - 1) + '](this)"';
}
function btn(t, fn, c = "") {
  return '<button class="' + c + '"' + event(fn) + ">" + t + "</button>";
}
const primary = (t, f) => btn(t, f, "primary"),
  row = (...s) => '<div class="row">' + s.join("") + "</div>",
  h = (t) => "<h2>" + t + "</h2>",
  sub = (t) => "<small>" + t + "</small>";
function field(label, id, v = "", type = "decimal", cb = () => {}) {
  return (
    "<label>" +
    label +
    '<input id="' +
    id +
    '" ' +
    (type === "decimal"
      ? 'inputmode="decimal"'
      : type === "date"
        ? 'type="date" max="' + date() + '"'
        : "") +
    ' value="' +
    esc(v) +
    '"' +
    event((e) => cb(e.value), "input") +
    "></label>"
  );
}
function select(arr, v, cb) {
  return (
    "<select" +
    event((e) => cb(e.value), "change") +
    ">" +
    arr
      .map(
        (x) =>
          "<option " + (x === v ? "selected" : "") + ">" + esc(x) + "</option>",
      )
      .join("") +
    "</select>"
  );
}
function photo(i, c = "") {
  if (i >= 34) {
    i -= 34;
    return (
      '<div class="photo more ' +
      c +
      '" style="background-position:' +
      ((i % 4) * 100) / 3 +
      "% " +
      (Math.floor(i / 4) * 100) / 3 +
      '%"></div>'
    );
  }
  if (i >= 9) {
    i -= 9;
    return (
      '<div class="photo med ' +
      c +
      '" style="background-position:' +
      (i % 5) * 25 +
      "% " +
      Math.floor(i / 5) * 25 +
      '%"></div>'
    );
  }
  return (
    '<div class="photo ' +
    c +
    '" style="background-position:' +
    (i % 3) * 50 +
    "% " +
    Math.floor(i / 3) * 50 +
    '%"></div>'
  );
}
function thumb(x) {
  return x.pic != null
    ? photo(x.pic, "thumb")
    : x.img
      ? '<img loading="lazy" alt="🏷️" src="' + esc(x.img) + '">'
      : '<span class="thumb">' + (x.icon || "🏷️") + "</span>";
}
function item(x, info, f, end = "›") {
  return btn(
    thumb(x) +
      '<span class="grow">' +
      esc(x.n) +
      sub(info) +
      "</span><b>" +
      end +
      "</b>",
    f,
    "item",
  );
}
function render() {
  stopCamera();
  events = [];
  stack.at(-1)();
  scrollTo(0, 0);
}
function go(fn) {
  stack.push(fn);
  render();
}
function root(i) {
  tab = i;
  stack = [];
  go([today, recipes, progress][i]);
}
function back() {
  if (stack.length > 1) {
    stack.pop();
    render();
  } else if (tab) root(0);
  else return false;
  return true;
}
const paths = [
  "M4 5h16v16H4z M4 10h16 M8 3v4 M16 3v4",
  "M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15",
  "M3 3v18h18 M6 16l5-6 4 3 6-9",
];
function page(title, body, action = "") {
  let home = stack.length === 1;
  main.innerHTML =
    row(
      home ? "" : btn("‹", back),
      '<h1 class="grow">' + esc(title) + "</h1>",
      home ? btn("⚙ Ajustes", settings, "plain") : "",
    ) + body;
  foot.innerHTML =
    action +
    (home
      ? "<nav>" +
        ["Hoy", "Recetas", "Progreso"]
          .map((t, i) =>
            btn(
              '<svg width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="' +
                paths[i] +
                '"/></svg>' +
                t,
              () => {
                if (!i) day = date();
                if (i === 2) weekDay = date();
                root(i);
              },
              tab === i ? "current" : "",
            ),
          )
          .join("") +
        "</nav>"
      : "");
}
function settings() {
  go(() =>
    page(
      "Ajustes",
      sub("Deja en blanco los valores opcionales.") +
        field("Objetivo diario · kcal", "goal", db.goal) +
        field("Peso inicial · kg", "start", db.start) +
        field("Objetivo de peso · kg", "target", db.target) +
        (window.AppUpdates
          ? h("Actualizaciones") +
            sub("Versión instalada · " + esc(AppUpdates.version())) +
            btn("Buscar actualizaciones", () => AppUpdates.check(true))
          : "") +
        h("Tus datos") +
        sub(
          "Solo en este dispositivo. Desinstalar borra el diario. Valores orientativos de USDA FoodData Central y Open Food Facts (ODbL, fotos CC BY-SA).",
        ),
      primary("Guardar ajustes", () => {
        let data = {};
        for (let k of ["goal", "start", "target"]) {
          let v = $(k).value;
          if (v && !(num(v) > 0 && num(v) < 100000))
            return alert("Revisa los valores");
          data[k] = v ? num(v) : "";
        }
        Object.assign(db, data);
        save();
        back();
      }),
    ),
  );
}
const sum = (a) => a.reduce((s, x) => s + x.kcal, 0),
  total = (d) => sum(db.days[d] || []);
function dateNav(d, set, label) {
  return row(
    btn("‹", () => set(shift(d, -1))),
    '<label class="date grow"><strong>' +
      label +
      '</strong><input type="date" max="' +
      date() +
      '" value="' +
      d +
      '"' +
      event((e) => {
        if (e.value && e.value <= date()) set(e.value);
      }, "change") +
      "></label>",
    btn("›", () => {
      if (d < date()) set(shift(d, 1));
    }),
  );
}
function today() {
  let t = Math.round(total(day)),
    g = db.goal,
    list = db.days[day] || [];
  page(
    "Mi Dieta",
    dateNav(
      day,
      (d) => {
        day = d;
        render();
      },
      (day === date() ? "Hoy · " : "") + pretty(day),
    ) +
      '<section class="summary">' +
      sub("CALORÍAS DEL DÍA") +
      '<span class="big">' +
      fmt(t) +
      "</span> " +
      (g
        ? "de " +
          cal(g) +
          '<progress value="' +
          Math.min(g, t) +
          '" max="' +
          g +
          '"></progress>' +
          sub(
            t > g
              ? cal(t - g) + " por encima del objetivo"
              : cal(g - t) + " disponibles",
          )
        : "kcal") +
      "</section>" +
      preview() +
      h("Comidas") +
      (list.length
        ? list
            .map((x, i) =>
              item(x, desc(x), () => portion(copy(x), i), cal(x.kcal)),
            )
            .join("")
        : '<div class="empty">' +
          photo(8) +
          "Todavía no hay comidas." +
          sub("Añade la primera cuando quieras.") +
          "</div>"),
    primary("＋ Añadir comida", add),
  );
}
function shortcuts(a) {
  return a
    .map((x) => item(x, desc(x) + " · " + cal(x.kcal), () => portion(copy(x))))
    .join("");
}
function add() {
  go(() =>
    page(
      "Añadir comida",
      h("Favoritos") +
        (shortcuts(db.fav) || sub("Guarda una cantidad con ☆ al registrar.")) +
        h("Recientes") +
        (shortcuts(db.recent.slice(0, 4)) ||
          sub("Aquí aparecerán tus últimas comidas.")) +
        h("Elegir comida") +
        [
          ["Bebidas", "☕", () => picker((x) => portion(x), false, true)],
          ["Receta", "🍲", () => browse(false)],
          ["Precocinados", "🥘", () => browse(true)],
          ["Ingrediente", "🍅", () => picker((x) => portion(x))],
          ["Producto envasado", "🏷️", products],
          ["Entrada manual", "✎", () => manual()],
        ]
          .map(([n, icon, f]) => item({ n, icon }, "", f))
          .join(""),
    ),
  );
}
const desc = (x) =>
  fmt(x.q) +
  " " +
  esc(x.unit) +
  (x.extra?.length ? " + " + x.extra.map((y) => esc(y.n)).join(", ") : "");
function units(x) {
  return { ...(x.u.g ? db.units[x.id] : {}), ...x.u };
}
function energy(x) {
  return (x.q * units(x)[x.unit] * x.k) / 100 + sum(x.extra || []);
}
function amount(x, update) {
  let u = units(x);
  x.unit ??= x.cat === "Bebidas" && x.u.ml ? "ml" : Object.keys(u)[0];
  x.q ??= x.unit === "g" || x.unit === "ml" ? 100 : 1;
  return (
    row(
      field("Cantidad", "q", x.q, "decimal", (v) => {
        x.q = num(v);
        update();
      }),
      "<label>Medida" +
        select(Object.keys(u), x.unit, (v) => {
          x.unit = v;
          update();
        }) +
        "</label>",
    ) +
    (x.u.ml && !x.parts && !["Aceites y aliños"].includes(x.cat)
      ? '<div class="chips">' +
        (/café/i.test(x.n) ? [30, 60, 150, 200] : [150, 200, 250, 330, 500])
          .map((v) =>
            btn(v + " ml", () => {
              x.q = v;
              x.unit = "ml";
              render();
            }),
          )
          .join("") +
        "</div>"
      : "") +
    (x.u.g && !x.parts
      ? btn("＋ Guardar otra medida", () => measure(x), "plain")
      : "")
  );
}
function measure(x) {
  go(() =>
    page(
      "Mi medida",
      field("Nombre de la medida", "measure", "", "text") +
        field("Peso en gramos", "grams"),
      primary("Guardar medida", () => {
        let n = $("measure").value.trim(),
          g = num($("grams").value);
        if (!n || n in units(x) || !(g > 0 && g < 100000))
          return alert("Usa otro nombre y un peso válido");
        (db.units[x.id] ??= {})[n] = g;
        x.unit = n;
        x.q = 1;
        save();
        back();
      }),
    ),
  );
}
function valid(x) {
  return x.q > 0 && isFinite(energy(x)) && energy(x) >= 0;
}
function portion(x, index) {
  let editing = index != null;
  x.extra ??= [];
  function update() {
    let star = $("star");
    if (star)
      star.textContent = db.fav.some((y) => key(y) === key(x))
        ? "★ Quitar de favoritos"
        : "☆ Guardar cantidad en favoritos";
    $("energy").textContent = valid(x) ? cal(energy(x)) : "—";
  }
  function store() {
    if (!valid(x)) {
      alert("Revisa la cantidad");
      return false;
    }
    x.kcal = energy(x);
    x.u = units(x);
    return true;
  }
  function key(y) {
    return JSON.stringify([y.n, y.q, y.unit, y.k, y.extra]);
  }
  function quick(q) {
    x.q = q;
    x.unit = "ración";
    render();
  }
  go(() => {
    let controls = amount(x, update);
    page(
      x.n,
      row(thumb(x), '<div class="big" id="energy"></div>') +
        sub(pretty(day) + " · " + esc(x.source || "Receta")) +
        (x.parts
          ? row(
              btn("½ ración", () => quick(0.5), "grow"),
              btn("1 ración", () => quick(1), "grow"),
            )
          : "") +
        controls +
        (x.parts
          ? h("Solo en mi plato") +
            x.extra
              .map((y, i) =>
                item(
                  y,
                  desc(y),
                  () => {
                    x.extra.splice(i, 1);
                    render();
                  },
                  "Quitar",
                ),
              )
              .join("") +
            btn("＋ Extra sin repartir", () =>
              picker((y) => {
                x.extra.push(y);
                render();
              }, true),
            )
          : "") +
        "<p>" +
        btn(
          '<span id="star"></span>',
          () => {
            if (!store()) return;
            let j = db.fav.findIndex((y) => key(y) === key(x));
            if (j < 0) db.fav.unshift(copy(x));
            else db.fav.splice(j, 1);
            save();
            render();
          },
          "plain",
        ) +
        "</p>" +
        (editing
          ? btn("Borrar entrada", () => {
              db.days[day].splice(index, 1);
              save();
              root(0);
            })
          : ""),
      primary(
        editing ? "Guardar cambios" : "Registrar · " + pretty(day),
        () => {
          if (!store()) return;
          let list = (db.days[day] ??= []);
          list[index ?? list.length] = copy(x);
          db.recent = [
            copy(x),
            ...db.recent.filter((y) => key(y) !== key(x)),
          ].slice(0, 12);
          save();
          root(0);
        },
      ),
    );
    update();
  });
}
function matchesText(text, q) {
  const clean = (s) => normText(s).replace(/[^a-z0-9]/g, "");
  return q
    .trim()
    .split(/\s+/)
    .every((t) => clean(text).includes(clean(t)));
}
function picker(done, chooseAmount = false, drinks = false) {
  let cat = drinks ? "Bebidas" : "Todas",
    query = "",
    take = 24;
  const all = [...Object.values(foods), ...Object.values(db.products)];
  function refresh() {
    take = 24;
    list();
  }
  function list() {
    const beverages = cat === "Bebidas";
    const options = all.filter(
      (x) =>
        (cat === "Todas" ||
          x.cat === cat ||
          (beverages && x.u.ml && x.cat !== "Aceites y aliños")) &&
        matchesText(x.n + " " + x.cat, query),
    );
    if (beverages)
      options.sort(
        (a, b) => Number(b.cat === "Bebidas") - Number(a.cat === "Bebidas"),
      );
    const mixed =
      drinks && beverages
        ? defaults.filter((r) => r.cat === "Bebidas" && matchesText(r.n, query))
        : [];
    const brands =
      beverages || (cat === "Todas" && query.trim().length > 1)
        ? localMeals.filter(
            (x) =>
              (!beverages || x.cat === "Bebidas") &&
              !db.products[x.id] &&
              matchesText(x.n, query),
          )
        : [];
    const listItems = [
      ...options.slice(0, 4),
      ...mixed,
      ...options.slice(4),
      ...brands,
    ];
    $("results").innerHTML =
      btn(
        "Buscar en Open Food Facts",
        () => online(1, query, beverages ? "Bebidas" : "Todas", productRow),
        "plain",
      ) +
      '<section id="online"></section>' +
      (listItems.length
        ? sub(listItems.length + " resultados")
        : sub("Sin coincidencias locales")) +
      listItems
        .slice(0, take)
        .map((x) =>
          x.parts
            ? item(x, cal(batch(x)) + " / ración", () => done(dish(x)))
            : x.k == null
              ? productRow(x)
              : item(
                  x,
                  (x.basis
                    ? cal(x.value) + " / " + x.basis
                    : cal(x.k * (x.u.ml || 1)) +
                      " / 100 " +
                      (x.u.ml ? "ml" : Object.keys(x.u)[0])) +
                    " · " +
                    esc(x.source),
                  () => {
                    stack.pop();
                    let y = copy(x);
                    if (!chooseAmount) return done(y);
                    pickExtra(y);
                  },
                ),
        )
        .join("") +
      (listItems.length > take
        ? btn(
            "Ver más",
            () => {
              take += 24;
              list();
            },
            "plain",
          )
        : "");
  }
  function pickExtra(y) {
    go(() => {
      function update() {
        $("part").textContent = valid(y) ? cal(energy(y)) : "—";
      }
      page(
        y.n,
        amount(y, update) + '<b id="part"></b>',
        primary("Añadir al plato", () => {
          if (valid(y)) {
            y.kcal = energy(y);
            stack.pop();
            done(y);
          }
        }),
      );
      update();
    });
  }
  function productRow(x) {
    return item(
      x,
      (x.value != null ? cal(x.value) + " / " + x.basis : "Revisar etiqueta") +
        " · Open Food Facts",
      () =>
        manual(db.products[x.id] || x, (y) => {
          stack.pop();
          stack.pop();
          if (!chooseAmount) return done(y);
          pickExtra(y);
        }),
    );
  }
  go(() => {
    page(
      drinks ? "Bebidas" : "Ingredientes",
      field(
        drinks ? "Buscar café, refresco o marca" : "Buscar ingrediente",
        "search",
        query,
        "text",
        (v) => {
          query = v;
          refresh();
        },
      ) +
        select(["Todas", ...new Set(all.map((x) => x.cat))], cat, (v) => {
          cat = v;
          refresh();
        }) +
        (drinks
          ? '<div class="chips">' +
            [
              "Todo",
              "Café",
              "Refresco",
              "Zero",
              "Té",
              "Zumo",
              "Batido",
              "Cerveza",
            ]
              .map((t) =>
                btn(t, () => {
                  query = t === "Todo" ? "" : t;
                  $("search").value = query;
                  refresh();
                }),
              )
              .join("") +
            "</div>"
          : "") +
        '<section id="results"></section>',
    );
    list();
  });
}
const defaults = [
  [
    "Gazpacho andaluz",
    "Cuchara",
    4,
    [
      [170457, 1000],
      [168409, 150],
      [170427, 100],
      [169230, 3],
      [171413, 40],
      [172240, 20],
    ],
  ],
  [
    "Lentejas con verduras",
    "Cuchara",
    4,
    [
      [172420, 300],
      [170393, 150],
      [170000, 120],
      [170457, 200],
      [171413, 25],
    ],
  ],
  [
    "Ensalada de tomate y aguacate",
    "Ensaladas",
    2,
    [
      [170457, 300],
      [171705, 180],
      [170000, 40],
      [171413, 12],
    ],
  ],
  [
    "Garbanzos con espinacas",
    "Cuchara",
    2,
    [
      [173757, 400],
      [168462, 250],
      [169230, 6],
      [171413, 20],
    ],
  ],
  [
    "Tortilla de patatas",
    "Cenas rápidas",
    4,
    [
      [170026, 600],
      [171287, 300],
      [171413, 50],
      [170000, 100],
    ],
  ],
  [
    "Pollo con arroz",
    "Cenas rápidas",
    2,
    [
      [171477, 260],
      [168878, 350],
      [170427, 100],
      [171413, 15],
    ],
  ],
  [
    "Bocadillo de jamón",
    "Cenas rápidas",
    1,
    [
      [172675, 100],
      [168282, 50],
      [170457, 40],
      [171413, 5],
    ],
  ],
].map(([n, cat, count, parts], pic) => ({
  n,
  cat,
  count,
  pic,
  parts: parts.map(([id, q]) => ({ ...foods[id], q, unit: "g" })),
}));
function batch(r) {
  return r.parts.reduce((s, x) => s + energy(x), 0);
}
function dish(r) {
  return {
    ...copy(r),
    k: (batch(r) * 100) / r.count,
    u: { ración: 1, ...(r.mass ? { g: r.count / r.mass } : {}) },
    q: 1,
    unit: "ración",
  };
}
// Intercala familias para mostrar más variedad en la primera pantalla.
for (let variant = 0; variant < 4; variant++) {
  defaults.push(...mediterranean.filter((_, index) => index % 4 === variant));
}
const normText = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
const groups = [
  "Pizzas",
  "Sopas y cremas",
  "Arroces",
  "Pastas",
  "Ensaladas",
  "Legumbres",
  "Otros",
];
function packaged(code, [name, brand, value, img, group]) {
  let n = name + (brand ? " · " + brand : "");
  let i = [
    /pizza/,
    /crema|sopa|gazpacho|salmorejo|caldo/,
    /paella|arroz|risotto/,
    /pasta|ramen|noodle|lasa[gñ]|macarr|spag|raviol|fideo/,
    /ensalada|salad|tabul|taboul/,
    /garbanz|lentej|alubia|fabada/,
  ].findIndex((re) => re.test(normText(name)));
  return {
    id: "p" + code,
    n,
    cat: group || groups[i] || "Otros",
    value,
    basis: group === "Bebidas" ? "100 ml" : "100 g",
    img: /^https:\/\/images\.openfoodfacts\.org\//.test(img) ? img : null,
    source: "Open Food Facts · " + code + " · Revisa la etiqueta y la unidad",
  };
}
const localMeals = Object.entries(prepared).map(([code, x]) =>
  packaged(code, x),
);
let packed = false,
  query = "",
  category = "Todas",
  limit = 16;
function browse(productsOnly) {
  packed = productsOnly;
  mine = false;
  query = "";
  category = "Todas";
  limit = 16;
  go(recipes);
}
async function online(pageNumber, query, category, result) {
  const box = $("online");
  box.textContent = "Buscando en España…";
  const filters = {
    Bebidas: "beverages",
    Pizzas: "pizzas",
    "Sopas y cremas": "soups",
    Arroces: "rice-dishes",
    Pastas: "pasta-dishes",
    Ensaladas: "salads",
    Legumbres: "legumes",
  };
  const term = query.replace(/[^\p{L}\p{N} ]/gu, " ").trim();
  const q =
    'countries:"en:spain"' +
    (filters[category]
      ? ' AND categories:"en:' + filters[category] + '"'
      : "") +
    (term ? " AND (" + term + ")" : "");
  try {
    const params = new URLSearchParams({
      q,
      langs: "es",
      page_size: 16,
      page: pageNumber,
      fields:
        "code,product_name,product_name_es,brands,nutriments,image_front_small_url,categories",
    });
    const res = await fetch(
      "https://search.openfoodfacts.org/search?" + params,
      { signal: AbortSignal.timeout(12000) },
    );
    const data = await res.json();
    if (!box.isConnected) return;
    const hits = data.hits
      .filter(
        (x) => /^\d+$/.test(x.code) && (x.product_name_es || x.product_name),
      )
      .map((x) =>
        packaged(x.code, [
          x.product_name_es || x.product_name,
          x.brands?.[0]?.replace(/^xx:/, ""),
          x.nutriments?.["energy-kcal_100g"],
          x.image_front_small_url,
          x.categories?.includes("en:beverages") ? "Bebidas" : null,
        ]),
      );
    box.innerHTML =
      h("Open Food Facts") +
      (hits.map(result).join("") || sub("Sin resultados en línea")) +
      row(
        pageNumber > 1
          ? btn("Anterior", () =>
              online(pageNumber - 1, query, category, result),
            )
          : "",
        pageNumber < data.page_count
          ? btn("Siguiente", () =>
              online(pageNumber + 1, query, category, result),
            )
          : "",
      );
    box.scrollIntoView();
  } catch {
    box.textContent =
      "Sin conexión con Open Food Facts. Puedes usar el catálogo local.";
  }
}
function recipes() {
  let all = packed ? localMeals : mine ? Object.values(db.recipes) : defaults;
  const categories = ["Todas", ...new Set(all.map((x) => x.cat))];
  if (!categories.includes(category)) category = "Todas";
  function change() {
    limit = 16;
    list();
  }
  function result(x) {
    if (packed)
      return item(
        x,
        (x.value != null ? cal(x.value) + " / " + x.basis + "* · " : "") +
          esc(x.cat),
        () => manual(db.products[x.id] || x),
      );
    return btn(
      photo(x.pic) + esc(x.n) + sub(cal(batch(x) / x.count) + " / ración"),
      () => (stack.length > 1 ? portion(dish(x)) : edit(copy(x))),
      "card",
    );
  }
  function list() {
    const filtered = all.filter((x) => {
      const text = normText(
        [x.n, x.cat, ...(x.parts || []).map((p) => p.n)].join(" "),
      );
      return matchesText(text, query);
    });
    const matches = filtered.filter(
      (x) => category === "Todas" || category === x.cat,
    );
    const counts = categories.map((c) => [
      c,
      c === "Todas"
        ? filtered.length
        : filtered.filter((x) => x.cat === c).length,
    ]);
    function choose(c) {
      category = c;
      change();
    }
    const link = ([c, n]) =>
      btn(esc(c) + " · " + n, () => choose(c), c === category ? "active" : "");
    $("filters").innerHTML =
      '<div class="chips">' +
      [
        counts[0],
        ...counts
          .slice(1)
          .sort((a, b) =>
            a[0] === category ? -1 : b[0] === category ? 1 : b[1] - a[1],
          ),
      ]
        .slice(0, 6)
        .map(link)
        .join("") +
      "</div>" +
      '<details><summary>Ver todas las categorías</summary><div class="categoryGrid">' +
      counts.map(link).join("") +
      "</div></details>" +
      (category !== "Todas" || query
        ? btn(
            "Limpiar filtros",
            () => {
              query = "";
              $("find").value = "";
              choose("Todas");
            },
            "plain",
          )
        : "");
    const singleFamily =
      !packed &&
      !mine &&
      matches.length > 1 &&
      matches.every((x) => x.pic === matches[0].pic);
    $("catalog").innerHTML =
      (packed
        ? btn(
            "Buscar más en Open Food Facts",
            () => online(1, query, category, result),
            "plain",
          ) +
          sub("* Comprueba si la etiqueta indica 100 g o 100 ml.") +
          '<section id="online"></section>'
        : "") +
      sub(matches.length + (packed ? " productos locales" : " recetas")) +
      (singleFamily
        ? '<div class="family">' +
          photo(matches[0].pic) +
          matches
            .map((x) =>
              btn(
                row(
                  '<span class="grow">' + esc(x.n) + "</span>",
                  "<b>" + cal(batch(x) / x.count) + "</b>",
                ),
                () => (stack.length > 1 ? portion(dish(x)) : edit(copy(x))),
                "card variant",
              ),
            )
            .join("") +
          "</div>"
        : '<div class="' +
          (packed ? "packages" : "grid") +
          '">' +
          matches.slice(0, limit).map(result).join("") +
          "</div>") +
      (matches.length > limit
        ? btn(
            "Ver más",
            () => {
              limit += 16;
              list();
            },
            "plain",
          )
        : "") +
      (!matches.length
        ? sub(
            mine && !all.length
              ? "Guarda una versión de una receta de diario."
              : "Prueba otra palabra o categoría.",
          )
        : "");
  }
  page(
    "Recetas",
    row(
      ...["Recetas de diario", "Mis recetas", "Precocinados"].map((t, i) =>
        btn(
          t,
          () => {
            packed = i === 2;
            mine = i === 1;
            query = "";
            category = "Todas";
            limit = 16;
            render();
          },
          "grow mode " + ((packed ? 2 : mine ? 1 : 0) === i ? "active" : ""),
        ),
      ),
    ) +
      field(
        packed ? "Buscar producto o marca" : "Buscar receta o ingrediente",
        "find",
        query,
        "text",
        (v) => {
          query = v;
          change();
        },
      ) +
      '<section id="filters"></section>' +
      '<section id="catalog"></section>',
    packed
      ? primary("Escanear o crear producto", products)
      : primary("＋ Crear receta", () =>
          edit({ n: "", count: 1, pic: 7, parts: [] }),
        ),
  );
  list();
}
function edit(r) {
  function check() {
    return (
      r.n.trim() &&
      r.parts.length &&
      r.parts.every(valid) &&
      r.count > 0 &&
      isFinite(r.count) &&
      (!r.mass || (r.mass > 0 && isFinite(r.mass))) &&
      isFinite(batch(r))
    );
  }
  function update() {
    $("calc").textContent = check()
      ? cal(batch(r)) + " en total · " + cal(batch(r) / r.count) + " / ración"
      : "Completa la receta";
    r.parts.forEach(
      (x, i) => ($("k" + i).textContent = valid(x) ? cal(energy(x)) : "—"),
    );
  }
  function choose(i) {
    picker((x) => {
      r.parts[i] = {
        ...x,
        q: x.u.envase ? 1 : 100,
        unit: x.cat === "Bebidas" && x.u.ml ? "ml" : Object.keys(x.u)[0],
      };
      render();
    });
  }
  function commit(asNew) {
    if (!check())
      return alert("Revisa el nombre, las cantidades y las raciones");
    if (asNew || !r.id) r.id = "r" + Date.now();
    r.cat = "Mis recetas";
    db.recipes[r.id] = copy(r);
    save();
    mine = true;
    packed = false;
    query = "";
    category = "Todas";
    root(1);
  }
  go(() => {
    page(
      "Editar receta",
      '<b class="sticky" style="display:block" id="calc"></b>' +
        field("Nombre", "name", r.n, "text", (v) => {
          r.n = v;
          update();
        }) +
        row(
          field("Raciones", "count", r.count, "decimal", (v) => {
            r.count = num(v);
            update();
          }),
          field(
            "Peso cocinado (g) · opcional",
            "mass",
            r.mass,
            "decimal",
            (v) => {
              r.mass = v;
              update();
            },
          ),
        ) +
        h("Ingredientes") +
        r.parts
          .map(
            (x, i) =>
              "<section>" +
              row(
                thumb(x),
                '<strong class="grow">' +
                  esc(x.n) +
                  sub('<span id="k' + i + '"></span>') +
                  "</strong>",
                btn(
                  "Quitar",
                  () => {
                    r.parts.splice(i, 1);
                    render();
                  },
                  "plain",
                ),
              ) +
              row(
                field("Cantidad", "q" + i, x.q, "decimal", (v) => {
                  x.q = num(v);
                  update();
                }),
                "<label>Medida" +
                  select(Object.keys(units(x)), x.unit, (v) => {
                    x.unit = v;
                    update();
                  }) +
                  "</label>",
              ) +
              row(
                btn("Sustituir", () => choose(i), "plain"),
                x.u.g ? btn("＋ Medida", () => measure(x), "plain") : "",
              ) +
              "</section>",
          )
          .join("") +
        btn("＋ Añadir ingrediente", () => choose(r.parts.length)) +
        (r.id ? btn("Guardar como copia", () => commit(true), "plain") : ""),
      row(
        btn("Guardar receta", () => commit(false), "grow"),
        btn(
          "Usar en mi plato",
          () => (check() ? portion(dish(r)) : alert("Revisa la receta")),
          "primary grow",
        ),
      ),
    );
    update();
  });
}
function manual(p = null, onSave = (x) => portion(x)) {
  let basis = p?.basis || "100 g";
  go(() =>
    page(
      p ? "Producto envasado" : "Entrada manual",
      (p?.img ? thumb(p) : "") +
        sub(esc(p?.source || "Datos de la etiqueta")) +
        field("Nombre", "name", p?.n, "text") +
        field("Calorías · kcal", "k", p?.value) +
        (p
          ? select(["100 g", "100 ml", "envase"], basis, (v) => (basis = v))
          : sub("Total de una ración")),
      primary(p ? "Guardar producto y continuar" : "Continuar", () => {
        let n = $("name").value.trim(),
          v = num($("k").value);
        if (!n || !$("k").value.trim() || !(v >= 0 && v < 100000))
          return alert("Indica nombre y calorías");
        let unit = p ? basis.split(" ").pop() : "ración",
          id = p?.id || "p" + Date.now(),
          x = {
            id,
            n,
            basis,
            value: v,
            cat: "Productos",
            img: p?.img,
            source:
              p && v === p.value && basis === p.basis ? p.source : "Manual",
            k: v * (basis === "envase" || !p ? 100 : 1),
            u: { [unit]: 1 },
          };
        if (p) {
          if (db.products[id]?.basis !== basis) delete db.units[id];
          db.products[id] = copy(x);
          save();
        }
        onSave(x);
      }),
    ),
  );
}
let scanning = false;
function stopCamera() {
  if (scanning) {
    scanning = false;
    Quagga.offDetected();
    Quagga.stop();
  }
}
function products() {
  let code = "";
  async function lookup() {
    stopCamera();
    if (!/^\d{8,14}$/.test(code)) return alert("Comprueba el código de barras");
    let id = "p" + code,
      screen = stack.at(-1),
      msg = $("status");
    if (db.products[id]) return manual(db.products[id]);
    msg.textContent = "Consultando Open Food Facts…";
    let p = { id };
    try {
      let res = await fetch(
        "https://world.openfoodfacts.org/api/v2/product/" +
          code +
          ".json?fields=product_name_es,product_name,nutriments,image_front_small_url,product_quantity_unit",
        { signal: AbortSignal.timeout(8500) },
      );
      let a = (await res.json()).product;
      if (a) {
        let img = a.image_front_small_url;
        p = {
          id,
          n: a.product_name_es || a.product_name,
          value: a.nutriments?.["energy-kcal_100g"],
          basis: a.product_quantity_unit === "ml" ? "100 ml" : "100 g",
          img: /^https:\/\/images\.openfoodfacts\.org\//.test(img) ? img : null,
          source: "Open Food Facts · " + code + " · Comprueba la etiqueta",
        };
      } else p.source = "Sin resultados. Introduce los datos de la etiqueta.";
    } catch {
      p.source = "No se pudo consultar. Introduce los datos de la etiqueta.";
    }
    if (screen === stack.at(-1)) manual(p);
  }
  function scan() {
    let target = $("scanner"),
      msg = $("status");
    if (!navigator.mediaDevices || !window.Quagga) {
      msg.textContent = "Usa el código manual";
      return;
    }
    if (scanning) return;
    scanning = true;
    Quagga.init(
      {
        inputStream: {
          type: "LiveStream",
          target,
          constraints: { facingMode: "environment" },
        },
        decoder: { readers: ["ean_reader", "ean_8_reader", "upc_reader"] },
        numOfWorkers: 0,
      },
      (err) => {
        if (err) {
          scanning = false;
          msg.textContent = "Cámara no disponible. Escribe el código.";
          return;
        }
        if (!target.isConnected || !scanning) {
          Quagga.stop();
          return;
        }
        Quagga.onDetected((r) => {
          code = r.codeResult.code;
          $("code").value = code;
          lookup();
        });
        Quagga.start();
      },
    );
  }
  go(() =>
    page(
      "Productos",
      '<div id="scanner"></div>' +
        btn("Usar cámara", scan) +
        field(
          "Código de barras",
          "code",
          code,
          "text",
          (v) => (code = v.trim()),
        ) +
        primary("Buscar en Open Food Facts", lookup) +
        '<p id="status"></p>' +
        btn("＋ Crear producto", () =>
          manual(/^\d{8,14}$/.test(code) ? { id: "p" + code } : {}),
        ) +
        h("Mis productos") +
        Object.values(db.products)
          .map((x) =>
            row(
              '<div class="grow">' +
                item(x, cal(x.value) + " / " + x.basis, () =>
                  portion(copy(x)),
                ) +
                "</div>",
              btn("Corregir", () => manual(x)),
            ),
          )
          .join(""),
    ),
  );
}
function monday(d) {
  return shift(d, -((new Date(d + "T12:00").getDay() + 6) % 7));
}
function graph(dates) {
  if (dates.length < 2) return sub("Añade otro pesaje para ver la evolución.");
  let a = dates.map((d) => db.weights[d]),
    lo = Math.min(...a),
    hi = Math.max(...a),
    start = Date.parse(dates[0]),
    end = Date.parse(dates.at(-1));
  const X = (d) => 10 + (290 * (Date.parse(d) - start)) / (end - start),
    Y = (y) => 110 - (96 * (y - lo)) / (hi - lo || 1);
  let groups = {};
  dates.forEach((d, i) => (groups[monday(d)] ??= []).push(i));
  let avg = (g) => g.reduce((s, i) => s + a[i], 0) / g.length;
  let points = Object.values(groups).map(
    (g) => g.reduce((s, i) => s + X(dates[i]), 0) / g.length + "," + Y(avg(g)),
  );
  return (
    '<svg viewBox="0 0 310 124"><polyline fill="none" stroke="#387563" stroke-width="3" points="' +
    points.join(" ") +
    '"/>' +
    dates
      .map(
        (d, i) =>
          '<circle cx="' +
          X(d) +
          '" cy="' +
          Y(a[i]) +
          '" r="4" fill="#a64227"/>',
      )
      .join("") +
    "</svg>" +
    row(sub(pretty(dates[0])), sub(pretty(dates.at(-1)))) +
    sub(
      "● Pesajes · " +
        fmt(lo) +
        " – " +
        fmt(hi) +
        " kg" +
        (points.length > 1 ? " · Línea verde: media semanal" : ""),
    )
  );
}
function weekStats(d) {
  let m = monday(d),
    days = Array.from({ length: 7 }, (_, i) => shift(m, i)),
    a = days.map(total);
  return {
    m,
    days,
    a,
    max: Math.max(1, ...a),
    s: a.reduce((x, y) => x + y),
    n: days.filter((d) => db.days[d]?.length).length,
  };
}
function weightStats() {
  let dates = Object.keys(db.weights).sort(),
    last = db.weights[dates.at(-1)];
  return { dates, last, delta: last - (db.start || db.weights[dates[0]]) };
}
function preview() {
  const { last, dates, delta } = weightStats(),
    { s, n } = weekStats(day);
  return (
    btn(
      row(
        "<span>" +
          sub(last ? "Último peso · " + pretty(dates.at(-1)) : "Peso") +
          "<strong>" +
          (last ? fmt(last) + " kg" : "Registrar peso") +
          "</strong></span>",
        last
          ? "<span>" +
              (delta > 0 ? "+" : "") +
              fmt(delta) +
              " kg" +
              sub("desde el inicio") +
              "</span>"
          : "＋",
      ),
      () => weight(date()),
      "weight",
    ) +
    row(
      "<strong>Semana · kcal</strong>",
      btn(
        n ? cal(s / n) + " de media ›" : "Ver progreso ›",
        () => {
          weekDay = day;
          root(2);
        },
        "plain",
      ),
    ) +
    bars(day, true)
  );
}
function bars(anchor, compact = false) {
  const { days, a, max } = weekStats(anchor);
  return (
    '<div class="row week ' +
    (compact ? "mini" : "") +
    '">' +
    days
      .map((d, i) => {
        let has = db.days[d]?.length;
        return btn(
          (has ? Math.round(a[i]) : "–") +
            '<div class="bar ' +
            (has ? "" : "missing") +
            '" style="height:' +
            Math.max(9, ((compact ? 41 : 115) * a[i]) / max) +
            'px"></div>' +
            "LMXJVSD"[i],
          () => {
            if (d <= date()) {
              day = d;
              root(0);
            }
          },
          compact && d === day ? "selected" : "",
        );
      })
      .join("") +
    "</div>"
  );
}
function progress() {
  const { m, days, n, s } = weekStats(weekDay),
    { dates, last, delta } = weightStats();
  page(
    "Progreso",
    h("Calorías") +
      row(
        btn("‹", () => {
          weekDay = shift(m, -7);
          render();
        }),
        pretty(m) + " – " + pretty(days[6]),
        btn("›", () => {
          if (m < monday(date())) {
            weekDay = shift(m, 7);
            render();
          }
        }),
      ) +
      "<p><strong>" +
      cal(s) +
      "</strong> en total" +
      sub(
        n
          ? cal(s / n) + " de media · " + n + " de 7 días registrados"
          : "Sin registros",
      ) +
      "</p>" +
      bars(weekDay) +
      sub("– Sin datos") +
      h("Peso") +
      (last
        ? '<span class="big">' +
          fmt(last) +
          "</span> kg" +
          sub(pretty(dates.at(-1))) +
          "<p>" +
          (delta > 0 ? "+" : "") +
          fmt(delta) +
          " kg desde el inicio" +
          (db.target
            ? sub(
                fmt(Math.abs(last - db.target)) +
                  " kg hasta el objetivo de " +
                  fmt(db.target) +
                  " kg",
              )
            : "") +
          "</p>" +
          graph(dates) +
          dates
            .reverse()
            .map((d) =>
              item(
                { n: pretty(d), icon: "⚖️" },
                fmt(db.weights[d]) + " kg",
                () => weight(d),
                "Editar",
              ),
            )
            .join("")
        : sub("Registra tu primer peso para ver la evolución.")),
    primary("＋ Registrar peso", () => weight(date())),
  );
}
function weight(d) {
  go(() =>
    page(
      "Registrar peso",
      field("Fecha", "wd", d, "date", (v) => {
        $("kg").value = db.weights[v] || "";
      }) +
        field("Peso · kg", "kg", db.weights[d]) +
        sub("Guardar sustituye el pesaje de la fecha elegida."),
      primary("Guardar peso", () => {
        let key = $("wd").value,
          v = num($("kg").value);
        if (!key || key > date() || !(v > 0 && v < 1500))
          return alert("Revisa la fecha y el peso");
        db.weights[key] = v;
        save();
        back();
      }),
    ),
  );
}
root(0);

document.addEventListener("visibilitychange", () => {
  if (document.hidden) return;
  if (date() !== opened) {
    if (stack.length === 1 && day === opened) day = date();
    if (weekDay === opened) weekDay = date();
    opened = date();
    if (stack.length === 1) render();
  }
});
