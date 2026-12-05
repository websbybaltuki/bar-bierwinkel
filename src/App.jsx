import { useEffect, useMemo, useState } from "react";
import { supportedLanguages, translations } from "./i18n/translations";
import {
  allergenMeta,
  formatEuro,
  getBottleBeerCatalog,
  getDrinkCatalog,
  getCompleteMenus,
  getMenuSections,
  normalizeKey
} from "./data/menu";

const MAP_EMBED_URL =
  import.meta.env.VITE_MAP_EMBED_URL ||
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3132.5574426676135!2d-0.6934849!3d38.266569000000004!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xd63b68c79e2798d%3A0xbe1411f868907d7c!2sBierwinkel%20Elche!5e0!3m2!1sen!2ses!4v1772485321842!5m2!1sen!2ses";
const MAP_LINK_URL =
  import.meta.env.VITE_MAP_LINK_URL ||
  "https://maps.app.goo.gl/QggDacB3iVjiyzvM9";


const RESERVATION_PHONE = "+34 966 61 26 52";
const MOBILE_PHONE = "670052243";
const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL || "elche@bierwinkel.es";
const WHATSAPP_URL = import.meta.env.VITE_WHATSAPP_URL || "https://wa.me/34670052243";
const INSTAGRAM_URL =
  import.meta.env.VITE_INSTAGRAM_PROFILE || "https://www.instagram.com/bierwinkel_elche/?hl=es";
const PAGE_KEYS = ["inicio", "menu", "album", "visitanos"];
const VISIBLE_ALLERGEN_CODES = ["gluten", "eggs", "soy", "dairy", "fish", "mustard", "sesame", "peanuts", "lupin"];
const ALLERGEN_LABEL_OVERRIDES = {
  dairy: "Leche",
  sesame: "Sésamo"
};

// Mapeo: ID de cerveza (generado desde Cervezas.json) → archivo de imagen en /public/cervezas/
// Sin mapeo (sin cerveza en el menú): Becks.jpeg, BarbarBok.jpeg, Corona.jpeg,
//   Dinckerlaker.jpeg, HogaerdaaenGranCru.jpeg (duplicado), ChouffeIPA.jpeg (duplicado)
const DEFAULT_SHEET_BEER_IMAGE = "/logo_bwk.png";
const BEER_IMAGES = {
  // ── CERVEZAS DE NAVIDAD (temporada) ────────────────────────────────────────
  "cervezas_botella_val_dieu_noel":             "/cervezas/navidad/ValdieuNoel.jpg",
  "cervezas_botella_fort_lapin_snowlapin":      "/cervezas/navidad/Fortlapin.jpg",
  "cervezas_botella_circus_winter_ale":         "/cervezas/navidad/Circus.jpg",
  "cervezas_botella_grelotte":                  "/cervezas/navidad/Grelotte.jpg",
  "cervezas_botella_tete_de_mort_x_mas":        "/cervezas/navidad/TeteDeMort.jpg",
  "cervezas_botella_blanche_des_neiges":        "/cervezas/navidad/BlancheDesNeiges.jpg",
  "cervezas_botella_gordon_christmas":          "/cervezas/navidad/GordonXmas.jpg",
  "cervezas_botella_bush_de_noel":              "/cervezas/navidad/BushNoel.jpg",
  "cervezas_botella_gouden_carolus_christmas":  "/cervezas/navidad/CarolusChristmas.jpg",
  "cervezas_botella_mere_noel":                 "/cervezas/navidad/MereNoel.jpg",
  "cervezas_botella_abbaye_des_rocs":           "/cervezas/navidad/AbbayeDesRocs.jpg",
  "cervezas_botella_bons_v_ux_37_5cl":          "/cervezas/navidad/BonsVoeux.jpg",       // "œ" → "_" en normalizeKey
  "cervezas_botella_grimbergen_winter":         "/cervezas/navidad/Grimbergenwinter.jpg",
  "cervezas_botella_corsendonk_christmas":      "/cervezas/navidad/Corsendonk.jpg",
  "cervezas_botella_delirium_christmas":        "/cervezas/navidad/DeliriumChristmas.jpg",
  "cervezas_botella_barbe_noel":                "/cervezas/navidad/BarbeNoel.jpg",
  "cervezas_botella_leffe_winter":              "/cervezas/navidad/LeffeWinter.jpg",
  "cervezas_botella_gordon_christmas_0_0":      "/cervezas/navidad/GordonXmasS_A.jpg",
  "cervezas_botella_st_bernardus_christmas_ale":"/cervezas/navidad/StBernardus.jpg",
  "cervezas_botella_pere_noel":                 "/cervezas/navidad/PeredeNoel.jpg",
  "cervezas_botella_rochehaut_hivern_ale":      "/cervezas/navidad/Rochehaut.jpg",
  "cervezas_botella_lupulus_hibernatus":        "/cervezas/navidad/Hibernatus.jpg",
  "cervezas_botella_stille_nacht":              "/cervezas/navidad/StilleNacht.jpg",
  "cervezas_botella_st_feuillien_cuvee_de_noel":"/cervezas/navidad/CuveedeNoel.jpg",
  "cervezas_botella_n_ice_chouffe":             "/cervezas/navidad/NiceChouffe.jpg",
  "cervezas_botella_anosteke_hiver":            DEFAULT_SHEET_BEER_IMAGE,  // ponytail: sin foto aún, sale el logo
  "cervezas_botella_ours_polaire":              "/cervezas/navidad/OursPolaire.jpg",

  // ── CERVEZAS DE TRIGO ──────────────────────────────────────────────────────
  "cervezas_botella_hoegaarden_blanca":         "/cervezas/hoegaarden.jpeg",              // Hoegaarden Blanca
  "cervezas_botella_hoegaarden_grand_cru":      "/cervezas/HogaerdaaenGranCru.jpeg",       // Hoegaarden Grand Cru
  "cervezas_botella_hoegaarden_fruto_prohibido": "/cervezas/Hogaardenfrutoprohibido.jpg",   // Hoegaarden Fruto Prohibido
  "cervezas_botella_paulaner_50cl":             "/cervezas/Paulaner.jpeg",                // Paulaner 50cl
  "cervezas_botella_weihenstephan_hefe_50cl":   "/cervezas/Weihenstephaner.jpeg",         // Weihenstephan Hefe 50cl
  "cervezas_botella_erdinger_pikantus_50cl":    "/cervezas/Erdinger.jpeg",                // Erdinger Pikantus 50cl
  "cervezas_botella_sanwald":                   "/cervezas/Sanwald.jpeg",                 // Sanwald

  // ── ESPECIALIDADES EXTRA ───────────────────────────────────────────────────
  "cervezas_botella_la_chouffe":                "/cervezas/Lachouffe.jpg",                // La Chouffe
  "cervezas_botella_becks":                     "/cervezas/Becks.jpeg",                   // Becks
  "cervezas_botella_dinckel_privaat":           "/cervezas/Dinckerlaker.jpeg",            // Dinckel Privaat
  "cervezas_botella_corona":                    "/cervezas/Corona.jpeg",                  // Corona
  "cervezas_botella_triple_moines":             "/cervezas/TripleMoines.jpeg",            // Triple Moines
  "cervezas_botella_barbar_blonde":             "/cervezas/Barbar%20Blonde.jpeg",         // Barbar Blonde
  "cervezas_botella_barbar_bock_meca":          "/cervezas/BarbarBok.jpeg",               // Barbar Bock Meca
  "cervezas_botella_st_feuillien":              "/cervezas/StFeuillien.jpeg",             // St Feuillien
  "cervezas_botella_delirium_red":              "/cervezas/Deliriumred.jpeg",             // Delirium Red
  "cervezas_botella_la_divine":                 "/cervezas/Ladivine.jpeg",                // La Divine
  "cervezas_botella_delirium_tremens":          "/cervezas/cerveza_botella_delirium_tremens.jpeg", // Delirium Tremens
  "cervezas_botella_kasteel_donker":            "/cervezas/KasteelDonker.jpg",            // Kasteel Donker
  "cervezas_botella_kasteel_triple":            "/cervezas/Kaasteltriple.jpeg",           // Kasteel Triple
  "cervezas_botella_tripel_karmeliet":          "/cervezas/TripleKarmeliet.jpeg",         // Tripel Karmeliet
  "cervezas_botella_gulden_draak":              "/cervezas/GuldenDraak.jpeg",             // Gulden Draak
  "cervezas_botella_gulden_draak_9000":         "/cervezas/GuldenDrak9000.jpeg",          // Gulden Draak 9000
  "cervezas_botella_satan_red":                 "/cervezas/Satanred.jpg",                 // Satan Red
  "cervezas_botella_satan_gold":                "/cervezas/Satan_gold.jpeg",              // Satan Gold
  "cervezas_botella_la_guillotine":             "/cervezas/La%20guillot%C3%ADneme.jpeg",  // La Guillotine

  // ── ABADÍA ─────────────────────────────────────────────────────────────────
  "cervezas_botella_leffe_blonde":              "/cervezas/LeffeBlonde.jpeg",             // Leffe Blonde
  "cervezas_botella_leffe_brune":               "/cervezas/LeffeBrune.jpeg",              // Leffe Brune
  "cervezas_botella_leffe_tripel":              "/cervezas/Leffetriple.jpeg",             // Leffe Tripel
  "cervezas_botella_grimbergen_triple":         "/cervezas/GrimbergenTriple.jpeg",        // Grimbergen Triple
  "cervezas_botella_grimbergen_double_ambree":  "/cervezas/GrimbergeDouble.jpeg",         // Grimbergen Double Ambrée
  "cervezas_botella_maredsous_brune":           "/cervezas/Maredsousbrune.jpeg",          // Maredsous Brune
  "cervezas_botella_maredsous_tripel":          "/cervezas/Maredsoustriple.jpeg",         // Maredsous Tripel
  "cervezas_botella_st_bernardus_prior":        "/cervezas/SaintBernardusPrior.jpeg",     // St Bernardus Prior
  "cervezas_botella_st_bernardus_abt":          "/cervezas/SaintBernardus12.jpeg",        // St Bernardus Abt
  "cervezas_botella_het_kapittel_pater":        "/cervezas/HetKapittel.jpeg",             // Het Kapittel Pater
  "cervezas_botella_het_kapittel_abt":          "/cervezas/HetKapittelWatou.jpeg",        // Het Kapittel Abt

  // ── PALE ALE / IPA / ALTA FERMENTACIÓN ────────────────────────────────────
  "cervezas_botella_chouffe_ipa":               "/cervezas/ChouffeIPA.jpeg",              // Chouffe IPA
  "cervezas_botella_judas":                     "/cervezas/Judas.jpeg",                   // Judas
  "cervezas_botella_troubadour_magma":          "/cervezas/TroubadourMagma.jpeg",         // Troubadour Magma
  "cervezas_botella_bush_beer_ambree":          "/cervezas/BushCaractere.jpeg",           // Bush Beer Ambrée
  "cervezas_botella_duvel":                     "/cervezas/Duvel.jpeg",                   // Duvel
  "cervezas_botella_duvel_tripel_hop_citra":    "/cervezas/DuvelHopCitra.jpeg",           // Duvel Tripel Hop Citra
  "cervezas_botella_palm":                      "/cervezas/Palm.jpeg",                    // Palm
  "cervezas_botella_martin_s_ipa_55":           "/cervezas/MatinsIPA55.jpeg",             // Martin's IPA 55
  "cervezas_botella_brewdog_punk_ipa":          "/cervezas/BrewdrogIPA.jpeg",             // BrewDog Punk IPA

  // ── TRAPENSES ──────────────────────────────────────────────────────────────
  "cervezas_botella_achel_dubbel":              "/cervezas/AchelDubbel.jpeg",             // Achel Dubbel
  "cervezas_botella_orval":                     "/cervezas/Orval.jpeg",                   // Orval
  "cervezas_botella_chimay_roja":               "/cervezas/Chimayroja.jpeg",              // Chimay Roja
  "cervezas_botella_chimay_blanca":             "/cervezas/Chimay_blanca.jpeg",           // Chimay Blanca
  "cervezas_botella_chimay_azul":               "/cervezas/ChimayAzul.jpeg",              // Chimay Azul
  "cervezas_botella_westmalle_tripel":          "/cervezas/Westmalletriple.jpeg",         // Westmalle Tripel
  "cervezas_botella_westmalle_dubbel":          "/cervezas/WestmalleDubell.jpeg",         // Westmalle Dubbel
  "cervezas_botella_rochefort_10":              "/cervezas/Rocherfort10.jpeg",            // Rochefort 10
  "cervezas_botella_rochefort_8":               "/cervezas/Rochefort8.jpeg",              // Rochefort 8
  "cervezas_botella_la_trappe_dubbel":          "/cervezas/Latrappedubel.jpeg",           // La Trappe Dubbel
  "cervezas_botella_la_trappe_tripel":          "/cervezas/Latrappetriple.jpeg",          // La Trappe Tripel
  "cervezas_botella_la_trappe_quadrupel":       "/cervezas/Latrappequadruple.jpeg",       // La Trappe Quadrupel

  // ── LAGERS ─────────────────────────────────────────────────────────────────
  "cervezas_botella_1906":                      "/cervezas/1906.jpeg",                    // 1906
  "cervezas_botella_estrella_galicia":          "/cervezas/EstrellaGalicia.jpeg",         // Estrella Galicia
  "cervezas_botella_bud":                       "/cervezas/Budweiser.jpeg",               // Bud
  "cervezas_botella_heineken":                  "/cervezas/Heineken.jpeg",                // Heineken
  "cervezas_botella_biere_du_demon":            "/cervezas/Bieredudemon.jpeg",            // Biere du Demon
  "cervezas_botella_lowenbrau":                 "/cervezas/Lowenbrau.jpeg",               // Löwenbrau
  "cervezas_botella_samichlaus":                "/cervezas/Samischlaus.jpeg",             // Samichlaus

  // ── PILSEN ─────────────────────────────────────────────────────────────────
  "cervezas_botella_urquell_pilsner":           "/cervezas/PilserUrquell.jpeg",           // Urquell Pilsner
  "cervezas_botella_stella_artois":             "/cervezas/StellaArtois.jpeg",            // Stella Artois
  "cervezas_botella_carlsberg":                 "/cervezas/Calsberg.jpeg",                // Carlsberg
  "cervezas_botella_budvar_budejovick":         "/cervezas/BudvarBudejovick.jpg",         // Budvar. Budejovick
  "cervezas_botella_kronenbourg":               "/cervezas/Kronenbourg.jpg",              // Kronenbourg
  "cervezas_botella_warsteiner":                "/cervezas/Wasteiner.jpeg",               // Warsteiner

  // ── PORTER Y STOUT ─────────────────────────────────────────────────────────
  "cervezas_botella_guinness_special_export":   "/cervezas/GuinnessSpecialExport.jpeg",   // Guinness Special Export
  "cervezas_botella_troubadour_imperial_stout": "/cervezas/TroubadourImperialStout.jpeg", // Troubadour Imperial Stout
  "cervezas_botella_troubadour_obscura":        "/cervezas/TroubadourObscura.jpeg",       // Troubadour Obscura
  "cervezas_botella_super_bock_stout":          "/cervezas/S%C3%BAperBockStout.jpeg",     // Super Bock Stout

  // ── OTRAS ──────────────────────────────────────────────────────────────────
  "cervezas_botella_kasteel_rouge":             "/cervezas/KasteelRouge.jpg",             // Kasteel Rouge
  "cervezas_botella_charles_quint":             "/cervezas/CharlesQuint.jpg",             // Charles Quint
  "cervezas_botella_carolus_triple":            "/cervezas/CarolusTripel.jpg",            // Carolus Triple
  "cervezas_botella_val_dieu_triple":           "/cervezas/ValDieuTriple.jpg",            // Val Dieu Triple
  "cervezas_botella_founders":                  "/cervezas/FoundersPorter.jpg",           // Founders

  // ── CERVEZAS SIN GLUTEN ────────────────────────────────────────────────────
  "cervezas_sin_gluten_dougall_s_ipa":                "/cervezas/DougallsIPAsingluten.jpg",       // Dougall's IPA
  "cervezas_sin_gluten_mahou_tostada_0_0_sin_gluten": "/cervezas/Mahoutostada00singluten.jpg",    // Mahou Tostada 0,0 Sin Gluten
  "cervezas_sin_gluten_naturepils":                   "/cervezas/Naturepils.jpg",                 // Naturepils

  // ── CERVEZAS SIN ALCOHOL ───────────────────────────────────────────────────
  "cervezas_sin_alcohol_clausthaler":               "/cervezas/Clausthaler.jpg",               // Clausthaler
  "cervezas_sin_alcohol_corona_0_0":                "/cervezas/Corona00.jpg",                  // Corona 0,0
  "cervezas_sin_alcohol_heineken_0_0":              "/cervezas/Heineken00.jpg",                // Heineken 0,0
  "cervezas_sin_alcohol_mahou_0_0_tostada":         "/cervezas/Mahoutostada00.jpg",            // Mahou 0,0 Tostada
  "cervezas_sin_alcohol_super_bock_stout":          "/cervezas/Superbocksinalcohol.jpg",       // Super Bock Stout 0,0
  "cervezas_sin_alcohol_kopparberg_fresa_y_lima":   "/cervezas/Kopparbergsinalcohol.jpg",      // Kopparberg Fresa y Lima 0,0
  "cervezas_sin_alcohol_dinckel_privaat_0_0":       "/cervezas/Dinkelacker00.jpg",             // Dinckel Privaat 0,0

  // ── SIDRAS ─────────────────────────────────────────────────────────────────
  "sidras_kopparberg_fresa_y_lima":                 "/cervezas/Kopparbergfresaylima.jpg",      // Kopparberg Fresa y Lima
  "sidras_kopparberg_mixed_fruit":                  "/cervezas/Kopparbergmixed.jpg",           // Kopparberg Mixed Fruit
  "sidras_ladron_de_manzanas":                      "/cervezas/Ladrondemanzanas.jpg",          // Ladrón de Manzanas
  "sidras_magners":                                 "/cervezas/magners.jpg",                   // Magners
};
const BASE_BEER_CATALOG = [
  ...getBottleBeerCatalog(),
  ...getDrinkCatalog("CERVEZAS SIN GLUTEN",  "cervezas_sin_gluten"),
  ...getDrinkCatalog("CERVEZAS SIN ALCOHOL", "cervezas_sin_alcohol"),
  ...getDrinkCatalog("SIDRAS",               "sidras"),
];

const SHEET_SECTION_ID_ALIASES = {
  cervezas_de_botella: "cervezas_botella",
  cervezas_de_barril: "cervezas_barril",
  cervezas_sin_gluten: "cervezas_sin_gluten",
  cervezas_sin_alcohol: "cervezas_sin_alcohol",
  cervezas_lambic_y_frutas: "cervezas_frutas",
  licores_cubatas_otros: "licores"
};

const SHEET_CATALOG_SECTION_IDS = new Set([
  "cervezas_botella",
  "cervezas_sin_gluten",
  "cervezas_sin_alcohol",
  "sidras"
]);

const DEFAULT_SHEET_GROUP_LABELS = {
  es: "Otras",
  en: "Other",
  fr: "Autres",
  de: "Andere"
};

const SHEET_SERVING_LABELS = {
  glass: { es: "Caña", en: "Glass", fr: "Verre", de: "Glas" },
  mug: { es: "Jarra", en: "Mug", fr: "Chope", de: "Krug" },
  cup: { es: "Copa", en: "Cup", fr: "Coupe", de: "Kelch" },
  shot: { es: "Chupito", en: "Shot", fr: "Shot", de: "Schnaps" }
};

// ponytail: foto por convención de nombre, src/assets/comida/<id del plato>.jpg. Sin foto, no se pinta nada.
const FOOD_IMAGES = Object.fromEntries(
  Object.entries(
    import.meta.glob("./assets/comida/*.{jpg,jpeg,png,webp}", { eager: true, query: "?url", import: "default" })
  ).map(([path, url]) => [path.split("/").pop().replace(/\.\w+$/, ""), url])
);
const renderFoodPhoto = (item) =>
  FOOD_IMAGES[item.id] ? (
    <a className="menu-item-photo" href={FOOD_IMAGES[item.id]} target="_blank" rel="noreferrer">
      <img src={FOOD_IMAGES[item.id]} alt={item.name} loading="lazy" />
    </a>
  ) : null;
const getAllergenLabel = (code) => ALLERGEN_LABEL_OVERRIDES[code] || allergenMeta[code]?.label || code;

const getSheetValue = (row, ...keys) => {
  for (const key of keys) {
    const normalizedKey = normalizeKey(key);
    const value = row?.[normalizedKey];
    if (value === undefined || value === null) continue;
    const text = String(value).trim();
    if (text) return text;
  }
  return "";
};

const parseSheetNumber = (value) => {
  if (value === null || value === undefined) return null;
  const text = String(value).trim();
  if (!text) return null;
  const normalized = text.replace(/\s+/g, "").replace(",", ".");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
};

const getSheetSectionId = (row) => {
  const rawSectionId = getSheetValue(
    row,
    "seccion_id",
    "section_id",
    "seccion",
    "section",
    "menu_section",
    "menu"
  );
  const normalized = normalizeKey(rawSectionId);
  return SHEET_SECTION_ID_ALIASES[normalized] || normalized;
};

const buildSheetRowId = (row) => {
  const explicitId = getSheetValue(row, "id");
  if (explicitId) return explicitId;

  const sectionId = getSheetSectionId(row);
  const name = getSheetValue(row, "nombre", "name");
  if (!sectionId || !name) return "";
  return `${sectionId}_${normalizeKey(name)}`;
};

const isSheetRowAvailable = (row) =>
  getSheetValue(row, "disponible", "available").toUpperCase() !== "NO";

const isSheetRowRecommended = (row) =>
  getSheetValue(row, "recomendacion", "recommended").toUpperCase() === "SI";

const isSheetRowJuernesPromo = (row) =>
  getSheetValue(row, "promo_juernes", "promo_huernes", "juernes", "huernes").toUpperCase() === "SI";

const getSheetRowGroupName = (row, lang) =>
  getSheetValue(row, "categoria", "category", "grupo", "group") ||
  DEFAULT_SHEET_GROUP_LABELS[lang] ||
  DEFAULT_SHEET_GROUP_LABELS.es;

// descripcion_en / descripcion_fr / descripcion_de (opcionales) ganan a "descripcion" en su idioma
const getSheetRowNote = (row, lang = "es") =>
  getSheetValue(row, `descripcion_${lang}`, "descripcion", "description", "nota", "note") || null;

const getSheetRowImage = (row) =>
  getSheetValue(row, "imagen", "image", "img", "foto", "photo", "image_url") || null;

const getCatalogMatchKey = (sectionId, name) => {
  const normalizedSectionId = normalizeKey(sectionId);
  const normalizedName = normalizeKey(name);
  if (!normalizedSectionId || !normalizedName) return "";
  return `${normalizedSectionId}::${normalizedName}`;
};

const getSheetRowMatchKey = (row) =>
  getCatalogMatchKey(getSheetSectionId(row), getSheetValue(row, "nombre", "name"));

const getBeerMatchKey = (beer) =>
  getCatalogMatchKey(beer?.menuSection, beer?.name);

const hasRealCatalogImage = (beer) =>
  Boolean(beer?.img) && beer.img !== DEFAULT_SHEET_BEER_IMAGE;

const formatSheetRowPrice = (row, lang) => {
  const directPrice = parseSheetNumber(getSheetValue(row, "precio", "price"));
  if (directPrice !== null) return directPrice;

  const labels = SHEET_SERVING_LABELS;
  const parts = [
    {
      label: labels.glass[lang] || labels.glass.es,
      value: parseSheetNumber(getSheetValue(row, "precio_cana_33cl", "precio_cana", "price_glass"))
    },
    {
      label: labels.mug[lang] || labels.mug.es,
      value: parseSheetNumber(getSheetValue(row, "precio_jarra_50cl", "precio_jarra", "price_mug"))
    },
    {
      label: labels.cup[lang] || labels.cup.es,
      value: parseSheetNumber(getSheetValue(row, "precio_copa", "price_cup"))
    },
    {
      label: labels.shot[lang] || labels.shot.es,
      value: parseSheetNumber(getSheetValue(row, "precio_chupito", "price_shot"))
    }
  ].filter((part) => part.value !== null);

  if (parts.length === 0) return null;

  return parts
    .map((part) => `${part.label}: ${formatEuro(part.value, lang)}`)
    .join(" / ");
};

const buildSheetMenuItem = (row, lang) => ({
  id: buildSheetRowId(row),
  name: getSheetValue(row, "nombre", "name") || buildSheetRowId(row),
  price: formatSheetRowPrice(row, lang),
  note: getSheetRowNote(row, lang),
  allergens: []
});

const mergeSheetRowsIntoSection = (section, sheetRows, lang) => {
  const rowsForSection = sheetRows.filter((row) => getSheetSectionId(row) === section.id);
  if (rowsForSection.length === 0) return section;

  const existingIds = new Set(section.items.map((item) => item.id).filter(Boolean));
  const existingMatchKeys = new Set(
    section.items
      .map((item) => getCatalogMatchKey(section.id, item.name))
      .filter(Boolean)
  );

  if (section.groups && section.groups.length > 0) {
    const groups = section.groups.map((group) => ({
      ...group,
      items: [...group.items]
    }));
    const groupIndexByKey = new Map(
      groups.map((group, index) => [normalizeKey(group.category) || `group_${index + 1}`, index])
    );

    rowsForSection.forEach((row) => {
      const item = buildSheetMenuItem(row, lang);
      const itemMatchKey = getCatalogMatchKey(section.id, item.name);
      if (!item.id || existingIds.has(item.id) || (itemMatchKey && existingMatchKeys.has(itemMatchKey))) return;

      const groupName = getSheetRowGroupName(row, lang);
      const groupKey = normalizeKey(groupName) || `group_${groups.length + 1}`;

      if (!groupIndexByKey.has(groupKey)) {
        groupIndexByKey.set(groupKey, groups.length);
        groups.push({
          id: groupKey,
          category: groupName,
          items: []
        });
      }

      groups[groupIndexByKey.get(groupKey)].items.push(item);
      existingIds.add(item.id);
      if (itemMatchKey) existingMatchKeys.add(itemMatchKey);
    });

    return {
      ...section,
      groups,
      items: groups.flatMap((group) => group.items)
    };
  }

  const items = [...section.items];
  rowsForSection.forEach((row) => {
    const item = buildSheetMenuItem(row, lang);
    const itemMatchKey = getCatalogMatchKey(section.id, item.name);
    if (!item.id || existingIds.has(item.id) || (itemMatchKey && existingMatchKeys.has(itemMatchKey))) return;
    items.push(item);
    existingIds.add(item.id);
    if (itemMatchKey) existingMatchKeys.add(itemMatchKey);
  });

  return {
    ...section,
    items
  };
};

const getWeekSeed = () => {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((dayOfWeek + 6) % 7));
  monday.setHours(0, 0, 0, 0);
  return Math.floor(monday.getTime() / 1000);
};

const seededShuffle = (arr, seed) => {
  let s = seed;
  const rand = () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};
const PAGE_TRANSITION_MS = 280;
const MENU_ASSETS = {
  es: {
    appetizers: "/aperitivos_esp.png",
    menus: "/menus_esp.png"
  },
  en: {
    appetizers: "/aperitivos_eng.png",
    menus: "/menus_eng.png"
  }
};
const languageOptions = [
  { code: "es", label: "ES", flagSrc: "https://flagcdn.com/w40/es.png", flagAlt: "Bandera de España" },
  { code: "en", label: "EN", flagSrc: "https://flagcdn.com/w40/gb.png", flagAlt: "UK flag" },
  { code: "fr", label: "FR", flagSrc: "https://flagcdn.com/w40/fr.png", flagAlt: "Drapeau français" },
  { code: "de", label: "DE", flagSrc: "https://flagcdn.com/w40/de.png", flagAlt: "Deutsche Flagge" }
];

function App() {
  const initialLang = useMemo(() => {
    const saved = localStorage.getItem("bierwinkel-lang");
    return supportedLanguages.includes(saved) ? saved : "es";
  }, []);

  const initialPage = useMemo(() => {
    const hash = window.location.hash.replace("#", "").toLowerCase();
    return PAGE_KEYS.includes(hash) ? hash : "inicio";
  }, []);

  const [lang, setLang] = useState(initialLang);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activePage, setActivePage] = useState(initialPage);
  const [pageTransition, setPageTransition] = useState("in");
  const [menuType, setMenuType] = useState("comida");
  const [showAllergens, setShowAllergens] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [sheetOverrides, setSheetOverrides] = useState({});
  const [sheetRows, setSheetRows] = useState([]);
  const [sheetLoaded, setSheetLoaded] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [albumFilter, setAlbumFilter] = useState("");

  const handleEmailClick = (e) => {
    const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    if (!isTouch) e.preventDefault();
    navigator.clipboard.writeText(CONTACT_EMAIL).catch(() => {});
    setEmailCopied(true);
    window.setTimeout(() => setEmailCopied(false), 2500);
  };

  const t = translations[lang];
  const scheduleRows = t.scheduleRows || [];
  const assetLang = lang === "es" ? "es" : "en";
  const menuAssets = MENU_ASSETS[assetLang];
  const selectedLanguage = languageOptions.find((option) => option.code === lang) || languageOptions[0];
  const localizedMenuSections = useMemo(() => getMenuSections(lang), [lang]);
  const localizedCompleteMenus = useMemo(() => getCompleteMenus(lang), [lang]);
  const sheetRowsByMatchKey = useMemo(() => {
    const map = new Map();
    sheetRows.forEach((row) => {
      const matchKey = getSheetRowMatchKey(row);
      if (matchKey && !map.has(matchKey)) map.set(matchKey, row);
    });
    return map;
  }, [sheetRows]);
  const baseBeerImagesByMatchKey = useMemo(() => {
    const map = new Map();
    BASE_BEER_CATALOG.forEach((beer) => {
      const matchKey = getBeerMatchKey(beer);
      const image = BEER_IMAGES[beer.id];
      if (matchKey && image && !map.has(matchKey)) map.set(matchKey, image);
    });
    return map;
  }, []);
  const homeEvents = useMemo(() => {
    const fallbackEvents = t.events || [];
    const juernesPromoBeers = sheetRows
      .filter(
        (row) =>
          getSheetSectionId(row) === "cervezas_barril" &&
          isSheetRowAvailable(row) &&
          isSheetRowJuernesPromo(row)
      )
      .map((row) => getSheetValue(row, "nombre", "name"))
      .filter(Boolean);

    if (juernesPromoBeers.length === 0) return fallbackEvents;

    return [
      {
        day: t.juernesPromoDay || "Jueves",
        title: t.juernesPromoTitle || "Jueves de pintas",
        text: [
          t.juernesPromoIntro || "Pintas a 3\u20AC de 18:00 a 24:00.",
          juernesPromoBeers.join(" \u00b7 "),
          t.juernesPromoOutro || "\u00a1Es juernes, se brinda en Bierwinkel!"
        ].join("\n")
      },
      ...fallbackEvents.slice(1)
    ];
  }, [sheetRows, t]);
  const beerCatalog = useMemo(() => {
    const catalog = [];
    const seenIds = new Set();
    const seenMatchKeys = new Set();

    const addCatalogBeer = (beer, row, isSheetOnly = false) => {
      const id = beer.id || buildSheetRowId(row);
      const name = beer.name || getSheetValue(row, "nombre", "name") || id;
      const menuSection = beer.menuSection || getSheetSectionId(row);
      const matchKey = getCatalogMatchKey(menuSection, name);
      if (!id || seenIds.has(id) || (matchKey && seenMatchKeys.has(matchKey))) return;
      if (row && !isSheetRowAvailable(row)) return;

      const image =
        getSheetRowImage(row) ||
        BEER_IMAGES[id] ||
        (matchKey ? baseBeerImagesByMatchKey.get(matchKey) : null) ||
        (isSheetOnly ? DEFAULT_SHEET_BEER_IMAGE : null);
      if (!image) return;

      catalog.push({
        ...beer,
        id,
        name,
        categoria: beer.categoria || getSheetValue(row, "categoria", "category", "grupo", "group") || "",
        menuSection,
        descripcion: beer.descripcion || getSheetRowNote(row),
        origen: beer.origen || getSheetValue(row, "origen", "origin") || null,
        graduacion: beer.graduacion || getSheetValue(row, "graduacion", "abv", "grado") || null,
        precio: beer.precio ?? parseSheetNumber(getSheetValue(row, "precio", "price")),
        img: image
      });
      seenIds.add(id);
      if (matchKey) seenMatchKeys.add(matchKey);
    };

    BASE_BEER_CATALOG.forEach((beer) => {
      const matchKey = getBeerMatchKey(beer);
      const row = sheetOverrides[beer.id] || (matchKey ? sheetRowsByMatchKey.get(matchKey) : null);
      addCatalogBeer(beer, row);
    });

    sheetRows.forEach((row) => {
      const sectionId = getSheetSectionId(row);
      const id = buildSheetRowId(row);
      const name = getSheetValue(row, "nombre", "name") || id;
      const matchKey = getCatalogMatchKey(sectionId, name);
      if (
        !SHEET_CATALOG_SECTION_IDS.has(sectionId) ||
        !id ||
        seenIds.has(id) ||
        (matchKey && seenMatchKeys.has(matchKey))
      ) {
        return;
      }

      addCatalogBeer(
        {
          id,
          name,
          categoria: getSheetValue(row, "categoria", "category", "grupo", "group") || "",
          menuSection: sectionId,
          descripcion: getSheetRowNote(row),
          origen: getSheetValue(row, "origen", "origin") || null,
          graduacion: getSheetValue(row, "graduacion", "abv", "grado") || null,
          precio: parseSheetNumber(getSheetValue(row, "precio", "price"))
        },
        row,
        true
      );
    });

    return catalog;
  }, [baseBeerImagesByMatchKey, sheetOverrides, sheetRows, sheetRowsByMatchKey]);

  const filteredMenuSections = useMemo(() => {
    if (menuType === "menus") return [];
    let sections;
    if (menuType === "comida") {
      // Postres va como última sección de Comida (solo tiene 2 productos)
      sections = localizedMenuSections.filter((section) => section.type === "food" && section.id !== "menus");
    } else {
      sections = localizedMenuSections.filter((section) => section.type === "drink");
    }

    if (sheetRows.length > 0) {
      sections = sections.map((section) => mergeSheetRowsIntoSection(section, sheetRows, lang));
    }

    if (Object.keys(sheetOverrides).length === 0) return sections;

    const applyItem = (sectionId, item) => {
      const matchKey = getCatalogMatchKey(sectionId, item.name);
      const ov = sheetOverrides[item.id] || (matchKey ? sheetRowsByMatchKey.get(matchKey) : null);
      if (!ov) return item;
      if (!isSheetRowAvailable(ov)) return null;

      const price = formatSheetRowPrice(ov, lang);
      const note = getSheetRowNote(ov, lang);

      return {
        ...item,
        price: price ?? item.price,
        note: note || item.note
      };
    };

    return sections.map((section) => {
      if (section.groups) {
        const newGroups = section.groups
          .map((group) => ({
            ...group,
            items: group.items.map((item) => applyItem(section.id, item)).filter(Boolean)
          }))
          .filter((g) => g.items.length > 0);
        return { ...section, groups: newGroups, items: newGroups.flatMap((g) => g.items) };
      }
      return { ...section, items: section.items.map((item) => applyItem(section.id, item)).filter(Boolean) };
    });
  }, [lang, localizedMenuSections, menuType, sheetOverrides, sheetRows, sheetRowsByMatchKey]);

  const albumCatalog = useMemo(
    () => beerCatalog.filter(hasRealCatalogImage),
    [beerCatalog]
  );
  // Solo cervezas con foto: una recomendada sin foto saldría con el logo y descuadra la fila
  const weeklyBeers = useMemo(() => {
    if (!sheetLoaded) return [];
    const featured = albumCatalog.filter((beer) => {
      const matchKey = getBeerMatchKey(beer);
      const row = sheetOverrides[beer.id] || (matchKey ? sheetRowsByMatchKey.get(matchKey) : null);
      return isSheetRowRecommended(row);
    });
    if (featured.length > 0) return featured.slice(0, 5);
    return seededShuffle(albumCatalog, getWeekSeed()).slice(0, 5);
  }, [albumCatalog, sheetOverrides, sheetLoaded, sheetRowsByMatchKey]);
  const christmasBeers = useMemo(
    () => beerCatalog.filter((beer) => beer.categoria === "CERVEZAS DE NAVIDAD"),
    [beerCatalog]
  );
  const albumCategories = useMemo(
    () => [...new Set(albumCatalog.map((beer) => beer.categoria).filter(Boolean))],
    [albumCatalog]
  );
  const visibleAlbum = albumFilter ? albumCatalog.filter((beer) => beer.categoria === albumFilter) : albumCatalog;
  const foodHighlights = useMemo(
    () =>
      localizedMenuSections
        .filter((section) => section.type === "food")
        .flatMap((section) => section.items)
        .filter((item) => FOOD_IMAGES[item.id]),
    [localizedMenuSections]
  );

  const formatMenuPrice = (price) => {
    if (!price) return "";
    if (price === "Consultar") return price;
    if (typeof price === "string") return price;
    return formatEuro(price, lang);
  };



  const updateBrowserUrl = (page) => {
    if (page === "inicio") {
      history.replaceState(null, "", window.location.pathname + window.location.search);
      return;
    }
    history.pushState(null, "", "#" + page);
  };

  const navigateToPage = (page) => {
    setMenuOpen(false);
    if (page === activePage) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setPageTransition("out");
    window.setTimeout(() => {
      setActivePage(page);
      updateBrowserUrl(page);
      window.scrollTo(0, 0);
      setPageTransition("in");
    }, PAGE_TRANSITION_MS);
  };

  const scrollToHomeSection = (sectionId) => {
    const target = document.getElementById(sectionId);
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const goToHomeSection = (sectionId) => {
    setMenuOpen(false);
    if (activePage === "inicio") {
      scrollToHomeSection(sectionId);
      return;
    }

    setPageTransition("out");
    window.setTimeout(() => {
      setActivePage("inicio");
      updateBrowserUrl("inicio");
      setPageTransition("in");
      window.scrollTo({ top: 0, behavior: "smooth" });
      window.setTimeout(() => scrollToHomeSection(sectionId), 90);
    }, PAGE_TRANSITION_MS);
  };

  const goToBottleBeers = () => {
    setMenuType("bebida");
    navigateToPage("menu");
    window.setTimeout(() => {
      const el = document.getElementById("section-cervezas_botella");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, PAGE_TRANSITION_MS + 120);
  };

  // Lleva al producto concreto de la carta y lo resalta; si no está, a su grupo/sección
  const goToMenuItem = (type, itemId, fallbackElementIds = []) => {
    setMenuType(type);
    navigateToPage("menu");
    window.setTimeout(() => {
      const itemEl = document.getElementById(`item-${itemId}`);
      const el = itemEl || fallbackElementIds.map((id) => document.getElementById(id)).find(Boolean);
      if (!el) return;
      el.scrollIntoView({ behavior: "smooth", block: itemEl ? "center" : "start" });
      if (!itemEl) return;
      itemEl.classList.add("menu-item-flash");
      window.setTimeout(() => itemEl.classList.remove("menu-item-flash"), 2400);
    }, PAGE_TRANSITION_MS + 120);
  };

  const goToBeerSubgroup = (beer) =>
    goToMenuItem("bebida", beer.id, [
      `subgroup-${normalizeKey(beer.categoria)}`,
      `section-${beer.menuSection || "cervezas_botella"}`
    ]);

  const scrollToMenuSection = (sectionId) =>
    document.getElementById(`section-${sectionId}`)?.scrollIntoView({ behavior: "smooth", block: "start" });

  // Altura real de la cabecera (cambia en móvil) para la barra de secciones fija y los saltos
  useEffect(() => {
    const header = document.querySelector(".site-header");
    if (!header) return;
    const update = () => document.documentElement.style.setProperty("--header-h", `${header.offsetHeight}px`);
    const observer = new ResizeObserver(update);
    observer.observe(header);
    update();
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    localStorage.setItem("bierwinkel-lang", lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const revealElements = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.16 }
    );

    revealElements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [lang, activePage, menuType]);

  useEffect(() => {
    const orbs = document.querySelectorAll(".bg-orb");

    const handleMouseMove = (event) => {
      const x = event.clientX / window.innerWidth - 0.5;
      const y = event.clientY / window.innerHeight - 0.5;

      orbs.forEach((orb, index) => {
        const speed = (index + 1) * 20;
        orb.style.transform = `translate(${x * speed}px, ${y * speed}px)`;
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  useEffect(() => {
    const sheetId = import.meta.env.VITE_BEERS_SHEET_ID;
    const sheetGid = import.meta.env.VITE_BEERS_SHEET_GID || "0";
    const csvUrl =
      import.meta.env.VITE_BEERS_SHEET_CSV_URL ||
      (sheetId
        ? `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${sheetGid}`
        : null);

    const fallback = (reason) => {
      console.log("[Sheet] fallback activado:", reason);
      setSheetOverrides({});
      setSheetRows([]);
      setSheetLoaded(true);
    };

    if (!csvUrl) { fallback("sin URL configurada"); return; }

    fetch(csvUrl)
      .then((r) => r.text())
      .then((text) => {
        const clean = text.replace(/^\uFEFF/, "").replace(/\r/g, "");
        const lines = clean.trim().split("\n").filter((l) => l.trim());
        if (lines[0]?.trimStart().startsWith("<")) {
          console.error("[Sheet] La respuesta es HTML, no CSV. Publica la hoja: Archivo → Compartir → Publicar en la web → CSV");
          fallback("respuesta HTML en lugar de CSV");
          return;
        }
        if (lines.length < 2) { fallback("CSV vacío"); return; }
        const sep = lines[0].includes("\t") ? "\t" : lines[0].includes(";") ? ";" : ",";
        const parseCSVLine = (line) => {
          const fields = [];
          let cur = "";
          let inQ = false;
          for (let i = 0; i < line.length; i++) {
            const ch = line[i];
            if (inQ) {
              if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
              else if (ch === '"') { inQ = false; }
              else { cur += ch; }
            } else {
              if (ch === '"') { inQ = true; }
              else if (ch === sep) { fields.push(cur.trim()); cur = ""; }
              else { cur += ch; }
            }
          }
          fields.push(cur.trim());
          return fields;
        };
        const headers = parseCSVLine(lines[0]).map((h) => normalizeKey(h));
        const hasIdColumn = headers.includes("id");
        const hasNameColumn = headers.includes("nombre") || headers.includes("name");
        const hasSectionColumn =
          headers.includes("seccion_id") ||
          headers.includes("section_id") ||
          headers.includes("seccion") ||
          headers.includes("section");

        if (!hasIdColumn && !(hasNameColumn && hasSectionColumn)) {
          fallback("faltan columnas: usa 'id' o bien 'seccion_id' + 'nombre'");
          return;
        }

        const map = {};
        for (let i = 1; i < lines.length; i++) {
          const cols = parseCSVLine(lines[i]);
          const obj = {};
          headers.forEach((h, j) => { obj[h] = cols[j] ?? ""; });
          const id = buildSheetRowId(obj);
          if (!id) continue;
          obj.id = id;
          map[id] = obj;
        }
        setSheetOverrides(map);
        setSheetRows(Object.values(map));
        setSheetLoaded(true);
      })
      .catch((e) => fallback("error fetch: " + e.message));
  }, []);

  return (
    <>
      <div className="bg-orb orb-1"></div>
      <div className="bg-orb orb-2"></div>
      <div className="bg-orb orb-3"></div>
      {activePage === "inicio" ? (
        <div className="global-logo-watermark" aria-hidden="true">
          <img src="/logo_bwk.png" alt="" />
        </div>
      ) : null}

      <header className="site-header" id="top">
        <button className="logo logo-btn" onClick={() => navigateToPage("inicio")}>
          <img src="/logo_bwk.png" alt="Bierwinkel" className="brand-mark-header" />
          BIERWINKEL
        </button>

        <button className="menu-toggle" onClick={() => setMenuOpen((v) => !v)} aria-label="toggle menu">
          ☰
        </button>

        <nav className={`main-nav ${menuOpen ? "open" : ""}`}>
          <button className={`nav-link-btn ${activePage === "inicio" ? "active" : ""}`} onClick={() => navigateToPage("inicio")}>
            {t.navHome}
          </button>
          <button className="nav-link-btn" onClick={() => goToHomeSection("historia")}>
            {t.navHistory}
          </button>
          <button className="nav-link-btn nav-link-xmas" onClick={() => goToHomeSection("navidad")}>
            ❄ {t.navXmas}
          </button>
          <button className={`nav-link-btn ${activePage === "menu" ? "active" : ""}`} onClick={() => navigateToPage("menu")}>
            {t.navMenu}
          </button>
          <button className={`nav-link-btn ${activePage === "album" ? "active" : ""}`} onClick={() => navigateToPage("album")}>
            {t.navAlbum}
          </button>
          <button className={`nav-link-btn ${activePage === "visitanos" ? "active" : ""}`} onClick={() => navigateToPage("visitanos")}>
            {t.navVisit}
          </button>
        </nav>

        <div className="lang-switcher" role="group" aria-label="language switcher">
          <div className="lang-dropdown">
            <button
              className="lang-dropdown-trigger"
              onClick={() => setLangMenuOpen((value) => !value)}
              aria-label="Selección de idioma"
            >
              <img className="lang-flag-img" src={selectedLanguage.flagSrc} alt={selectedLanguage.flagAlt} />
              <span>{selectedLanguage.label}</span>
            </button>
            {langMenuOpen ? (
              <div className="lang-dropdown-menu">
                {languageOptions
                  .filter((option) => supportedLanguages.includes(option.code))
                  .map((option) => (
                    <button
                      key={option.code}
                      className={`lang-option ${lang === option.code ? "active" : ""}`}
                      onClick={() => {
                        setLang(option.code);
                        setLangMenuOpen(false);
                      }}
                    >
                      <img className="lang-flag-img" src={option.flagSrc} alt={option.flagAlt} />
                      <span>{option.label}</span>
                    </button>
                  ))}
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <main className={`page-shell ${pageTransition === "out" ? "page-out" : "page-in"}`}>
        {activePage === "inicio" ? (
          <>
            <section id="inicio" className="hero reveal">
              <p className="eyebrow">{t.heroEyebrow}</p>
              <h1>{t.heroTitle}</h1>
              <p className="hero-text">{t.heroText}</p>

              <div className="hero-cta">
                <button className="btn primary" onClick={() => navigateToPage("menu")}>
                  {t.heroBtnMenu}
                </button>
                <button className="btn ghost" onClick={() => scrollToHomeSection("visitanos-home")}>
                  {t.heroBtnReserve}
                </button>
              </div>

              <div className="hero-stats">
                <article>
                  <strong>+110</strong>
                  <span>{t.statBeers}</span>
                </article>
                <article>
                  <strong>17</strong>
                  <span>{t.statTaps}</span>
                </article>
                <article>
                  <strong>{t.statSince} 1998</strong>
                  <span>{t.statYear}</span>
                </article>
              </div>
            </section>

            {christmasBeers.length > 0 ? (
            <section id="navidad" className="section reveal home-section xmas-section">
              <div className="xmas-lights" aria-hidden="true"></div>
              <div className="section-heading">
                <p className="eyebrow">{t.xmasEyebrow}</p>
                <h2>{t.xmasTitle}</h2>
                <p className="xmas-intro">{t.xmasText}</p>
              </div>
              <div className="xmas-grid">
                {christmasBeers.map((beer) => (
                  <article
                    className="beer-album-card xmas-card"
                    key={beer.id}
                    onClick={() => goToBeerSubgroup(beer)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") goToBeerSubgroup(beer); }}
                  >
                    <div className="beer-album-img-wrap">
                      <img src={beer.img} alt={beer.name} loading="lazy" />
                    </div>
                    <div className="beer-album-info">
                      <h3 className="beer-album-name">{beer.name}</h3>
                      {beer.graduacion ? <p className="beer-album-abv">{beer.graduacion}</p> : null}
                      {/* La descripción de la carta acaba en la graduación ("... 7°"); aquí ya va en su línea */}
                      {beer.descripcion ? (
                        <p className="xmas-desc">{beer.descripcion.replace(/\s*[\d.,]+°$/, "")}</p>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
            </section>
            ) : null}

            <section id="historia" className="section reveal home-section">
              <div className="section-heading">
                <p className="eyebrow">{t.historyEyebrow}</p>
                <h2>{t.historyTitle}</h2>
              </div>
              <div className="history-grid">
                <p>{t.historyP1}</p>
                <p>{t.historyP2}</p>
                <p>{t.historyP3}</p>
              </div>
            </section>

            {/* Oculto hasta tener public/video/bierwinkel.mp4; descomentar al añadirlo.
            <section id="video" className="section reveal home-section">
              <video className="home-video" src="/video/bierwinkel.mp4" controls playsInline preload="metadata" />
            </section>
            */}

            <section id="cervezas-trigo" className="section reveal home-section">
              <div className="section-heading">
                <p className="eyebrow">{t.wheatBeersEyebrow}</p>
                <h2>{t.wheatBeersTitle}</h2>
              </div>
              <div
                className={`beer-album-grid beer-album-grid--centered beer-album-grid--weekly${
                  weeklyBeers.length > 0 && weeklyBeers.length < 5 ? " beer-album-grid--weekly-compact" : ""
                }`}
                style={{
                  "--weekly-columns": Math.max(weeklyBeers.length, 1),
                }}
              >
                {weeklyBeers.map((beer) => (
                  <article
                    className="beer-album-card"
                    key={beer.id}
                    onClick={() => goToBeerSubgroup(beer)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") goToBeerSubgroup(beer); }}
                  >
                    <div className="beer-album-img-wrap">
                      <img src={beer.img} alt={beer.name} loading="lazy" />
                    </div>
                    <div className="beer-album-info">
                      {beer.categoria ? <p className="beer-album-type">{beer.categoria}</p> : null}
                      <h3 className="beer-album-name">{beer.name}</h3>
                      {beer.origen ? <p className="beer-album-origin">{beer.origen}</p> : null}
                      {beer.graduacion ? <p className="beer-album-abv">{beer.graduacion}</p> : null}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {foodHighlights.length > 0 ? (
              <section id="cocina" className="section reveal home-section">
                <div className="section-heading">
                  <p className="eyebrow">{t.foodEyebrow}</p>
                  <h2>{t.foodTitle}</h2>
                </div>
                <div className="food-strip">
                  {foodHighlights.map((item) => (
                    <button className="food-card" key={item.id} onClick={() => goToMenuItem("comida", item.id)}>
                      <img src={FOOD_IMAGES[item.id]} alt={item.name} loading="lazy" />
                      <span className="food-card-name">{item.name}</span>
                      <span className="food-card-price">{formatMenuPrice(item.price)}</span>
                    </button>
                  ))}
                </div>
                <button className="btn primary food-strip-cta" onClick={() => { setMenuType("comida"); navigateToPage("menu"); }}>
                  {t.foodBtn}
                </button>
              </section>
            ) : null}

            <section id="eventos" className="section reveal home-section">
              <div className="section-heading">
                <p className="eyebrow">{t.eventsEyebrow}</p>
                <h2>{t.eventsTitle}</h2>
              </div>
              <div className={`event-list${homeEvents.length <= 2 ? " event-list--centered" : ""}`}>
                {homeEvents.map((event) => (
                  <article className="event-item" key={event.title}>
                    <p className="event-date">{event.day}</p>
                    <h3>{event.title}</h3>
                    <p>{event.text}</p>
                  </article>
                ))}
              </div>
            </section>

            <section id="visitanos-home" className="section reveal home-section">
              <div className="section-heading">
                <p className="eyebrow">{t.visitEyebrow}</p>
                <h2>{t.visitTitle}</h2>
              </div>

              <div className="visit-grid">
                <article className="visit-card schedule-card">
                  <h3>{t.scheduleTitle}</h3>
                  <div className="schedule-list">
                    {scheduleRows.map((row) => (
                      <div className="schedule-item" key={row.day}>
                        <span>{row.day}</span>
                        <strong>{row.hours}</strong>
                      </div>
                    ))}
                  </div>
                </article>

                <article className="visit-card">
                  <h3>{t.addressTitle}</h3>
                  <p>{t.addressText}</p>
                  <div className="map-frame-wrap">
                    <iframe src={MAP_EMBED_URL} title="Bierwinkel map home" loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade"></iframe>
                    <a href={MAP_LINK_URL} target="_blank" rel="noreferrer" className="map-click-overlay" aria-label={t.mapLinkText}></a>
                  </div>
                </article>

                <article className="visit-card">
                  <h3>{t.reserveTitle}</h3>
                  <p>{t.reserveText}</p>
                  <a className="btn primary" href={WHATSAPP_URL} target="_blank" rel="noreferrer">
                    {t.reserveBtn}: {MOBILE_PHONE}
                  </a>
                  <a className="btn ghost" href={`tel:${RESERVATION_PHONE.replace(/\s+/g, "")}`}>
                    {t.callBtn}: {RESERVATION_PHONE}
                  </a>
                  <a className="btn ghost" href={`mailto:${CONTACT_EMAIL}`} onClick={handleEmailClick}>
                    {emailCopied ? t.emailCopied : `Email: ${CONTACT_EMAIL}`}
                  </a>
                </article>
              </div>
            </section>

          </>
        ) : null}

        {activePage === "menu" ? (
          <section id="menu" className="section">
            <div className="section-heading">
              <p className="eyebrow">{t.menuEyebrow}</p>
              <h2>{t.menuTitle}</h2>
              <p>{t.menuText}</p>
            </div>

            <div className="menu-type-switch">
              <button
                className={`menu-type-btn ${menuType === "comida" ? "active" : ""}`}
                onClick={() => setMenuType("comida")}
              >
                {t.menuTabFood}
              </button>
              <button
                className={`menu-type-btn ${menuType === "bebida" ? "active" : ""}`}
                onClick={() => setMenuType("bebida")}
              >
                {t.menuTabDrink}
              </button>
              <button
                className={`menu-type-btn ${menuType === "menus" ? "active" : ""}`}
                onClick={() => setMenuType("menus")}
              >
                {t.menuTabFullMenus}
              </button>
            </div>

            {menuType !== "menus" ? (
              <>
                {filteredMenuSections.length > 1 ? (
                  <nav className="menu-jump" aria-label={t.menuTitle}>
                    {filteredMenuSections.map((section) => (
                      <button key={section.id} className="menu-jump-btn" onClick={() => scrollToMenuSection(section.id)}>
                        {section.category}
                      </button>
                    ))}
                  </nav>
                ) : null}
                <div className={`menu-sections-grid ${filteredMenuSections.length === 1 ? "single-item" : ""}`}>
                  {filteredMenuSections.map((section) => (
                    <article className="menu-section-card" key={section.id || section.category} id={section.id ? `section-${section.id}` : undefined}>
                      <h3>{section.category}</h3>
                      {Array.isArray(section.availableSausages) && section.availableSausages.length > 0 ? (
                        <div className="section-availability-block">
                          <p className="section-availability-title">
                            {t.menuAvailableSausages || "Salchichas disponibles"}
                          </p>
                          <div className="section-availability-list">
                            {section.availableSausages.map((sausage) => (
                              <span
                                key={`${section.id || section.category}-available-${sausage}`}
                                className="section-availability-item"
                              >
                                {sausage}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : null}
                      {section.groups && section.groups.length > 0 ? (
                        section.groups.map((group) => (
                          <div key={group.id} id={`subgroup-${group.id}`} className="menu-subgroup">
                            <h4 className="menu-subgroup-title">{group.category}</h4>
                            <ul className="menu-item-list">
                              {group.items.map((item) => (
                                <li key={`${group.id}-${item.id || item.name}`} id={item.id ? `item-${item.id}` : undefined}>
                                  {renderFoodPhoto(item)}
                                  <div className="menu-item-row">
                                    <span className="menu-item-name">
                                      {item.name}
                                    </span>
                                    <span className="menu-item-price">{formatMenuPrice(item.price)}</span>
                                  </div>
                                  {item.note ? <small>{item.note}</small> : null}
                                  {showAllergens && Array.isArray(item.allergens) && item.allergens.length > 0 ? (
                                    <div className="allergen-icons-row">
                                      {item.allergens
                                        .filter((code) => VISIBLE_ALLERGEN_CODES.includes(code) && allergenMeta[code])
                                        .map((code) => (
                                          <img
                                            key={`${group.id}-${item.id || item.name}-${code}`}
                                            className="allergen-icon-img"
                                            src={allergenMeta[code].img}
                                            title={getAllergenLabel(code)}
                                            alt={getAllergenLabel(code)}
                                          />
                                        ))}
                                    </div>
                                  ) : null}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))
                      ) : (
                        <ul className="menu-item-list">
                          {section.items.map((item) => (
                            <li key={`${section.id || section.category}-${item.id || item.name}`} id={item.id ? `item-${item.id}` : undefined}>
                              {renderFoodPhoto(item)}
                              <div className="menu-item-row">
                                <span className="menu-item-name">
                                  {item.name}
                                </span>
                                <span className="menu-item-price">{formatMenuPrice(item.price)}</span>
                              </div>
                              {item.note ? <small>{item.note}</small> : null}
                              {showAllergens && Array.isArray(item.allergens) && item.allergens.length > 0 ? (
                                <div className="allergen-icons-row">
                                  {item.allergens
                                    .filter((code) => VISIBLE_ALLERGEN_CODES.includes(code) && allergenMeta[code])
                                    .map((code) => (
                                      <img
                                        key={`${section.id || section.category}-${item.id || item.name}-${code}`}
                                        className="allergen-icon-img"
                                        src={allergenMeta[code].img}
                                        title={getAllergenLabel(code)}
                                        alt={getAllergenLabel(code)}
                                      />
                                    ))}
                                </div>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      )}
                    </article>
                  ))}
                </div>
              </>
            ) : (
              <div className="complete-menus-grid">
                {localizedCompleteMenus.map((menu) => (
                  <article className="menu-section-card complete-menu-card" key={menu.id}>
                    <div className="menu-item-row">
                      <h3>{menu.name}</h3>
                      <span className="menu-item-price">{formatEuro(menu.price, lang)}</span>
                    </div>
                    <div className="complete-menu-sections">
                      {menu.sections.map((section) => {
                        // Si todas las opciones llevan la misma descripción, se muestra una sola vez al final
                        const [first, ...rest] = section.options;
                        const sharedNote =
                          rest.length > 0 && first.description && rest.every((o) => o.description === first.description)
                            ? first.description
                            : null;
                        return (
                          <div key={`${menu.id}-${section.id || section.name}`} className="complete-menu-block">
                            <h4>{section.name}</h4>
                            {section.options.length > 0 ? (
                              <ul>
                                {section.options.map((option) => (
                                  <li key={`${menu.id}-${section.id || section.name}-${option.id || option.name}`}>
                                    <span>{option.name}</span>
                                    {option.description && !sharedNote ? <small>{option.description}</small> : null}
                                  </li>
                                ))}
                              </ul>
                            ) : null}
                            {sharedNote ? <small className="complete-menu-shared-note">{sharedNote}</small> : null}
                          </div>
                        );
                      })}
                    </div>
                  </article>
                ))}
              </div>
            )}

            {menuType !== "menus" ? (
              <>
                {showAllergens ? (
                  <div className="allergen-legend">
                    {VISIBLE_ALLERGEN_CODES.filter((code) => allergenMeta[code]).map((code) => {
                      const meta = allergenMeta[code];
                      return (
                        <span className="allergen-pill" key={code}>
                          <img
                            className="allergen-icon-img"
                            src={meta.img}
                            alt={getAllergenLabel(code)}
                            aria-hidden="true"
                          />
                          {getAllergenLabel(code)}
                        </span>
                      );
                    })}
                  </div>
                ) : null}

                <div className="allergen-toggle-wrap">
                  <button
                    className={`allergen-toggle-btn ${showAllergens ? "active" : ""}`}
                    onClick={() => setShowAllergens((value) => !value)}
                  >
                    {showAllergens ? t.menuHideAllergens : t.menuShowAllergens}
                  </button>
                </div>
              </>
            ) : null}

            <div className="menu-files-wrap">
              <div className="menu-files-links">
                <a className="btn ghost" href={menuAssets.appetizers} target="_blank" rel="noreferrer">
                  {t.menuOpenAppetizers}
                </a>
                <a className="btn ghost" href={menuAssets.menus} target="_blank" rel="noreferrer">
                  {t.menuOpenMenus}
                </a>
              </div>
            </div>
          </section>
        ) : null}

        {activePage === "album" ? (
          <section id="album" className="section">
            <div className="section-heading">
              <p className="eyebrow">{t.albumEyebrow}</p>
              <h2>{t.albumTitle}</h2>
              <p>{t.albumText}</p>
            </div>
            {albumCategories.length > 1 ? (
              <div className="menu-jump album-filter" role="group" aria-label={t.albumTitle}>
                {["", ...albumCategories].map((category) => (
                  <button
                    key={category || "all"}
                    className={`menu-jump-btn ${albumFilter === category ? "active" : ""}`}
                    aria-pressed={albumFilter === category}
                    onClick={() => setAlbumFilter(category)}
                  >
                    {category || t.albumFilterAll}
                  </button>
                ))}
              </div>
            ) : null}
            <div className="beer-album-grid">
              {visibleAlbum.map((beer) => (
                <article
                  className="beer-album-card"
                  key={beer.id}
                  onClick={() => goToBeerSubgroup(beer)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") goToBeerSubgroup(beer); }}
                >
                  <div className="beer-album-img-wrap">
                    <img src={beer.img} alt={beer.name} loading="lazy" />
                  </div>
                  <div className="beer-album-info">
                    {beer.categoria ? <p className="beer-album-type">{beer.categoria}</p> : null}
                    <h3 className="beer-album-name">{beer.name}</h3>
                    {beer.origen ? <p className="beer-album-origin">{beer.origen}</p> : null}
                    {beer.graduacion ? <p className="beer-album-abv">{beer.graduacion}</p> : null}
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {activePage === "visitanos" ? (
          <section id="visitanos" className="section">
            <div className="section-heading">
              <p className="eyebrow">{t.visitEyebrow}</p>
              <h2>{t.visitTitle}</h2>
            </div>

            <div className="visit-grid">
              <article className="visit-card schedule-card">
                <h3>{t.scheduleTitle}</h3>
                <div className="schedule-list">
                  {scheduleRows.map((row) => (
                    <div className="schedule-item" key={row.day}>
                      <span>{row.day}</span>
                      <strong>{row.hours}</strong>
                    </div>
                  ))}
                </div>
              </article>

              <article className="visit-card">
                <h3>{t.addressTitle}</h3>
                <p>{t.addressText}</p>
                <div className="map-frame-wrap">
                  <iframe src={MAP_EMBED_URL} title="Bierwinkel map" loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade"></iframe>
                  <a href={MAP_LINK_URL} target="_blank" rel="noreferrer" className="map-click-overlay" aria-label={t.mapLinkText}></a>
                </div>
              </article>

              <article className="visit-card">
                <h3>{t.reserveTitle}</h3>
                <p>{t.reserveText}</p>
                <a className="btn primary" href={WHATSAPP_URL} target="_blank" rel="noreferrer">
                  {t.reserveBtn}: {MOBILE_PHONE}
                </a>
                <a className="btn ghost" href={`tel:${RESERVATION_PHONE.replace(/\s+/g, "")}`}>
                  {t.callBtn}: {RESERVATION_PHONE}
                </a>
                <a className="btn ghost" href={`mailto:${CONTACT_EMAIL}`} onClick={handleEmailClick}>
                  {emailCopied ? t.emailCopied : `Email: ${CONTACT_EMAIL}`}
                </a>
              </article>
            </div>
          </section>
        ) : null}
      </main>

      <footer className="site-footer">
        <p>{t.footerText}</p>
        <div className="footer-socials" aria-label="Canales de contacto">
          <a
            className="footer-icon-link"
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram"
            title="Instagram"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2Zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4h-9Zm10.75 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />
            </svg>
          </a>
          <a
            className="footer-icon-link"
            href={WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="WhatsApp"
            title="WhatsApp"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2A10 10 0 0 0 3.4 17.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 2a8 8 0 0 1 7.9 9.3 8 8 0 0 1-11.8 5.2l-.4-.2-2.9.7.8-2.8-.3-.4A8 8 0 0 1 12 4Zm-3 4.3c-.3 0-.6.1-.8.4-.3.3-.9.9-.9 2.1s.9 2.4 1 2.5c.1.2 1.8 2.9 4.4 4 .6.3 1 .4 1.4.5.6.2 1.1.2 1.5.1.5-.1 1.6-.7 1.8-1.4.2-.7.2-1.2.1-1.3-.1-.1-.3-.2-.6-.4l-1.1-.5c-.3-.1-.5-.2-.7.2s-.8 1-1 1.2c-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.7-1.7-1-1-1.7-2.1-1.9-2.5-.2-.3 0-.5.1-.7.1-.1.3-.3.4-.5.1-.1.2-.3.3-.5.1-.2 0-.4 0-.5L10 8.8c-.1-.4-.4-.5-.7-.5H9Z" />
            </svg>
          </a>
        </div>
        <div className="footer-meta-wrap">
          <span className="footer-meta">{new Date().getFullYear()} © Bierwinkel</span>
          <span className="footer-separator" aria-hidden="true">
            |
          </span>
          <span className="footer-credit">
            {t.footerDesignBy}{" "}
            <a href="https://websbybaltuki.com/" target="_blank" rel="noreferrer">
              WebsByBaltuki
            </a>
          </span>
        </div>
      </footer>
    </>
  );
}

export default App;
