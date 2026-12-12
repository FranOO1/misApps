function exportBackup() {
  Files.exportData(JSON.stringify({ format: "MiDieta", version: 1, data: db }));
}
function restoreBackup(text) {
  try {
    const { format, version, data } = JSON.parse(text, (key, value) => {
      if (["__proto__", "constructor", "prototype"].includes(key))
        throw Error();
      if (key === "basis" && !["100 g", "100 ml", "envase"].includes(value))
        throw Error();
      if (
        key === "img" &&
        value &&
        !/^https:\/\/images\.openfoodfacts\.org\//.test(value)
      )
        throw Error();
      if (key === "pic" && value != null && !Number.isInteger(value))
        throw Error();
      return value;
    });
    const record = (x) => x && typeof x === "object" && !Array.isArray(x);
    const dateKey = (k) => /^\d{4}-\d\d-\d\d$/.test(k) && shift(k, 0) === k;
    function validateFood(x) {
      if (
        !record(x) ||
        typeof x.n !== "string" ||
        !record(x.u) ||
        !Number.isFinite(x.k) ||
        x.k < 0 ||
        !Object.values(x.u).every((v) => Number.isFinite(v) && v > 0)
      )
        throw Error();
      if (x.parts) x.parts.forEach(validateFood);
      if (x.extra) x.extra.forEach(validateFood);
    }
    function validateEntry(x) {
      validateFood(x);
      if (
        !Number.isFinite(x.kcal) ||
        !Number.isFinite(x.q) ||
        x.q <= 0 ||
        typeof x.unit !== "string"
      )
        throw Error();
    }
    if (
      format !== "MiDieta" ||
      version !== 1 ||
      !record(data) ||
      !["days", "weights", "recipes", "products", "units"].every((k) =>
        record(data[k]),
      ) ||
      !["fav", "recent"].every((k) => Array.isArray(data[k]))
    )
      throw Error();
    for (const k of ["start", "goal", "target"])
      if (data[k] && !Number.isFinite(data[k])) throw Error();
    for (const [d, a] of Object.entries(data.days)) {
      if (!dateKey(d)) throw Error();
      a.forEach(validateEntry);
    }
    for (const [d, w] of Object.entries(data.weights))
      if (!dateKey(d) || !Number.isFinite(w) || w <= 0) throw Error();
    for (const r of Object.values(data.recipes)) {
      if (
        !Array.isArray(r.parts) ||
        !r.parts.length ||
        !Number.isFinite(r.count) ||
        r.count <= 0 ||
        typeof r.n !== "string"
      )
        throw Error();
      r.parts.forEach(validateFood);
    }
    for (const u of Object.values(data.units))
      if (
        !record(u) ||
        !Object.values(u).every((n) => Number.isFinite(n) && n > 0)
      )
        throw Error();
    Object.values(data.products).forEach(validateFood);
    data.fav.forEach(validateEntry);
    data.recent.forEach(validateEntry);
    if (
      !confirm(
        "¿Sustituir los datos actuales por la copia? Contiene " +
          Object.keys(data.days).length +
          " días de diario y " +
          Object.keys(data.recipes).length +
          " recetas.",
      )
    )
      return;
    localStorage.setItem("dieta", JSON.stringify(data));
    for (const k of Object.keys(db)) delete db[k];
    Object.assign(db,data);
    day = weekDay = date();
    mine = packed = false;
    query = "";
    category = "Todas";
    root(0);
  } catch {
    alert(
      "No se pudo importar la copia. Comprueba el formato y el espacio libre. Tus datos se conservan.",
    );
  }
}
