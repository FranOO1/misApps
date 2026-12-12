// Gramos comestibles para el lote completo. El número indica piezas o raciones.
const additions = [];
function recipe(cat, n, pic, parts, count = 1) {
  additions.push({
    cat,
    n,
    pic,
    count,
    parts: parts.split(" ").map((pair) => {
      const [key, q] = pair.split(":");
      const id = ids[key] || spanishIds[key.replace(/_/g, " ")] || key;
      const f = foodById(id);
      if (!f?.u.g) throw Error("Ingrediente sin gramos: " + key);
      return { ...f, unit: "g", q: Number(q) };
    }),
  });
}
const balls =
  "167902:500 huevo:50 174928:55 170416:8 ajo:8 aceite:25 cebolla:150";
recipe(
  "Cerdo",
  "Albóndigas de cerdo en salsa de tomate",
  16,
  balls + " 170501:400",
  16,
);
recipe(
  "Cerdo",
  "Albóndigas en salsa de cebolla y vino blanco",
  50,
  balls + " 174837:120 174536:180",
  16,
);
recipe("Cerdo", "Lomo al ajillo", 51, "167818:160 ajo:9 aceite:9 174837:30");
recipe(
  "Cerdo",
  "Lomo con patatas",
  51,
  "167818:150 patata:200 cebolla:40 aceite:12",
);
recipe(
  "Cerdo",
  "Solomillo a la pimienta",
  42,
  "cerdo:160 170931:2 170859:40 aceite:6",
);
recipe(
  "Cerdo",
  "Solomillo con champiñones",
  42,
  "cerdo:160 setas:140 ajo:5 aceite:9",
);
recipe(
  "Cerdo",
  "Chuleta con patatas panadera",
  51,
  "168238:160 patata:185 cebolla:55 aceite:14",
);
recipe("Cerdo", "Costillas al horno", 52, "167853:200 ajo:5 171329:2 aceite:5");
recipe(
  "Cerdo",
  "Magro con tomate",
  53,
  "168230:170 170501:150 cebolla:60 ajo:4 aceite:9",
);
recipe(
  "Cerdo",
  "Secreto ibérico con pimientos",
  53,
  "secreto_ibérico:160 rojo:110 verde:80 aceite:7",
);
recipe("Pollo", "Pollo al ajillo", 31, "171077:165 ajo:8 aceite:12 174837:40");
recipe(
  "Pollo",
  "Pollo asado con patatas",
  31,
  "171450:160 patata:190 aceite:10 limon:20",
);
recipe(
  "Pollo",
  "Pechuga empanada",
  54,
  "171077:155 huevo:25 174928:30 aceite:14",
);
recipe(
  "Pollo",
  "Fajitas de pollo",
  55,
  "pollo:120 tortilla:85 rojo:75 verde:60 cebolla:35 aceite:6",
);
recipe(
  "Carnes",
  "Pavo con verduras",
  55,
  "pavo:140 calabacin:120 rojo:70 cebolla:45 aceite:9",
);
recipe(
  "Carnes",
  "Hamburguesa casera",
  56,
  "ternera:150 pan:90 lechuga:30 tomate:50 cebolla:20 aceite:4",
);
recipe(
  "Carnes",
  "Ternera guisada",
  57,
  "171206:155 zanahoria:85 cebolla:60 patata:150 aceite:9 174536:140",
);
recipe(
  "Carnes",
  "Albóndigas mixtas",
  50,
  "carne_picada_mixta:500 huevo:50 174928:45 170416:5 aceite:25 cebolla:140 174536:180",
  16,
);
recipe(
  "Cuchara",
  "Lentejas con chorizo",
  58,
  "lentejas:200 chorizo:55 patata:85 cebolla:40 zanahoria:50 aceite:6",
);
recipe(
  "Cuchara",
  "Cocido de garbanzos",
  59,
  "garbanzo:160 pollo:70 171206:70 zanahoria:65 patata:100 174536:180",
);
recipe(
  "Cuchara",
  "Potaje de vigilia",
  26,
  "garbanzo:170 espinaca:130 bacalao:90 huevo:50 aceite:9",
);
recipe(
  "Cuchara",
  "Alubias con verduras",
  26,
  "alubia:200 verde:50 puerro:65 tomate:110 aceite:9",
);
recipe(
  "Cuchara",
  "Sopa de pollo y fideos",
  60,
  "174536:300 pollo:60 168919:100 zanahoria:50",
);
recipe(
  "Platos fríos",
  "Salmorejo con huevo y jamón",
  61,
  "tomate:300 pan:50 ajo:3 aceite:18 huevo:35 jamón_serrano:25",
);
recipe(
  "Ensaladas",
  "Tomate aliñado con atún",
  21,
  "tomate:200 atun:85 cebolla:40 aceite:12 vinagre:8",
);
recipe(
  "Platos fríos",
  "Ensaladilla rusa",
  22,
  "patata:150 zanahoria:35 guisante:35 atun:55 huevo:40 171009:30",
);
recipe(
  "Arroces",
  "Arroz a la cubana",
  10,
  "arroz:180 huevo:55 tomate_frito:90 aceite:7 platano:80",
);
recipe(
  "Arroces",
  "Arroz con verduras",
  11,
  "arroz:180 zanahoria:75 guisante:55 rojo:60 aceite:10",
);
recipe(
  "Pastas",
  "Macarrones con tomate y carne",
  12,
  "pasta:180 ternera:85 tomate_frito:95 aceite:6",
);
recipe(
  "Pastas",
  "Espaguetis a la boloñesa",
  12,
  "pasta:180 ternera:100 zanahoria:40 cebolla:50 170501:120 aceite:7 parmesano:12",
);
recipe(
  "Pastas",
  "Lasaña de carne",
  62,
  "169736:75 ternera:100 leche:90 168894:10 mozzarella:40 170501:100 aceite:9",
);
recipe(
  "Verduras",
  "Patatas panadera",
  51,
  "patata:230 cebolla:70 verde:50 aceite:15",
);
recipe(
  "Pescados",
  "Merluza en salsa verde",
  63,
  "UK16-070:170 170416:10 ajo:5 aceite:12 174837:40 168894:8",
);
recipe(
  "Pescados",
  "Pescado a la plancha con patata",
  15,
  "UK16-070:160 patata:180 aceite:10 limon:15",
);
recipe(
  "Pescados",
  "Bacalao con tomate",
  17,
  "bacalao:160 tomate:180 cebolla:55 ajo:3 aceite:10",
);
recipe(
  "Pescados",
  "Sardinas con ensalada",
  18,
  "sardina:105 lechuga:90 tomate:130 cebolla:25 aceite:5",
);
recipe(
  "Internacional",
  "Curry de pollo",
  64,
  "171077:150 170172:80 170924:6 cebolla:70 arroz:120",
);
recipe(
  "Internacional",
  "Dhal de lenteja roja",
  64,
  "UK13-657:80 170172:70 tomate:80 cebolla:50 170924:4 ajo:4",
);
recipe(
  "Internacional",
  "Hummus",
  65,
  "garbanzo:220 168604:35 limon:30 ajo:4 aceite:15",
  4,
);
recipe(
  "Internacional",
  "Falafel",
  16,
  "173756:180 cebolla:80 170416:15 ajo:8 170923:4 aceite:30",
  12,
);
recipe(
  "Internacional",
  "Chili con carne",
  26,
  "ternera:110 175194:130 170501:150 rojo:50 cebolla:45 170923:2 aceite:8",
);
recipe(
  "Internacional",
  "Tacos de cerdo",
  45,
  "tortilla:75 167902:110 tomate:60 cebolla:40 aguacate:50",
);
recipe(
  "Internacional",
  "Arroz salteado",
  11,
  "arroz:185 huevo:50 guisante:45 zanahoria:55 174277:12 171016:8",
);
recipe(
  "Internacional",
  "Fideos con pollo",
  13,
  "168919:175 pollo:105 rojo:60 174277:14 171016:9",
);
recipe(
  "Internacional",
  "Shakshuka",
  61,
  "huevo:110 tomate:200 rojo:95 cebolla:65 170923:2 171329:3 aceite:10",
);
recipe("Bocadillos", "Bocadillo de salchichón", 6, "pan:95 salchichón:55");
recipe(
  "Bocadillos",
  "Bocadillo de lomo",
  43,
  "pan:95 167818:105 rojo:40 aceite:5",
);
recipe(
  "Bocadillos",
  "Bocadillo de tortilla",
  43,
  "pan:95 huevo:80 patata:90 aceite:12",
);
recipe(
  "Tostadas",
  "Tostada con tomate y aceite",
  30,
  "pan:70 tomate:60 aceite:10",
);
recipe("Desayunos", "Yogur con fruta", 37, "yogur:150 manzana:90 fresa:80");
recipe("Desayunos", "Avena con leche", 33, "avena:45 leche:200");
recipe(
  "Cenas rápidas",
  "Revuelto con champiñones",
  29,
  "huevo:110 setas:150 ajo:3 aceite:8",
);
