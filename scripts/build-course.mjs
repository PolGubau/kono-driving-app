// Builds the Permiso B course data from the raw DGT scrape.
// Input : ../../data/dgt_official_raw_es.json (workspace root /data)
// Output: ../src/assets/course/permiso-b.es.json
//
// Design:
// - Filters category === "Permiso B" (60 questions, all with image).
// - Derives a stable questionId from `fingerprint` (image_key).
// - Maps the 19 raw DGT topics to 5 narrative units for the path map.
// - Emits one single JSON consumed at startup to seed IndexedDB.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const RAW = resolve(__dirname, "../../data/dgt_official_raw_es.json");
const OUT = resolve(__dirname, "../src/assets/course/permiso-b.es.json");

// Idempotent guard: the raw DGT dataset is huge and not committed.
// If it's gone but the processed output already exists, skip silently.
if (!existsSync(RAW)) {
  if (existsSync(OUT)) {
    console.log("[course] raw input missing, output already present — skipping.");
    process.exit(0);
  }
  console.error(`[course] missing raw input: ${RAW}`);
  process.exit(1);
}

const UNITS = [
  {
    id: "u1-conductor",
    order: 1,
    name: "Tú y tu coche",
    subtitle: "Conductor, vehículo y mantenimiento",
    icon: "driver",
    color: "orange",
    topics: [
      "05_CONDUCTOR_FACTOR_HUMANO",
      "19_VEHICULOS_TIPOS",
      "20_VEHICULOS_PARTES",
      "16_MANTENIMIENTO",
    ],
  },
  {
    id: "u2-senales",
    order: 2,
    name: "Señales y agentes",
    subtitle: "Aprende a leer la vía",
    icon: "sign",
    color: "blue",
    topics: [
      "13_SENALES_CATALOGO",
      "14_SENALES_EN_CIRCULACION",
      "02_AGENTES",
      "08_LUCES_Y_ADVERTENCIAS_OPTICAS",
    ],
  },
  {
    id: "u3-circulacion",
    order: 3,
    name: "En la carretera",
    subtitle: "Circulación y maniobras",
    icon: "road",
    color: "green",
    topics: ["04_CIRCULACION", "09_MANIOBRAS"],
  },
  {
    id: "u4-seguridad",
    order: 4,
    name: "Seguridad y emergencias",
    subtitle: "Cuando algo se complica",
    icon: "shield",
    color: "red",
    topics: [
      "01_ACCIDENTES_-_EMERGENCIAS",
      "12_SEGURIDAD_ACTIVA_Y_PASIVA",
      "15_SERVICIOS_PRIORITARIOS_Y_DE_EMERGENCIA",
      "21_GRUPOS_RIESGO",
      "07_FACTORES_CLIMATOLOGICOS_Y_AMBIENTALES",
    ],
  },
  {
    id: "u5-entorno",
    order: 5,
    name: "Transporte y entorno",
    subtitle: "Carga, normativa y medio ambiente",
    icon: "truck",
    color: "purple",
    topics: [
      "17_TRANSPORTE",
      "10_MEDIO_AMBIENTE_Y_CONTAMINACION",
      "03_CENTROS_COLABORADORES",
      "22-RECURSOS",
    ],
  },
];

const TOPIC_TO_UNIT = new Map();
for (const u of UNITS) for (const t of u.topics) TOPIC_TO_UNIT.set(t, u.id);

const extractTopic = (url) => {
  const m = url?.match(/IMAGENES\/([^/]+)/);
  return m ? m[1] : "OTROS";
};

const raw = JSON.parse(readFileSync(RAW, "utf8"));
const filtered = raw.filter((q) => q.category === "Permiso B");

const unmapped = new Set();
const questions = filtered.map((q) => {
  const topic = extractTopic(q.image_url);
  const unitId = TOPIC_TO_UNIT.get(topic);
  if (!unitId) unmapped.add(topic);
  return {
    id: q.fingerprint, // image_key, stable enough (collisions handled at seed)
    courseId: "permiso-b",
    unitId: unitId ?? "u5-entorno",
    topic,
    question: q.question.trim(),
    options: q.options.map((o) => o.trim()),
    correctIndex: q.correct_option_index,
    imageUrl: q.image_url,
    imageKey: q.image_key,
  };
});

if (unmapped.size) {
  console.warn("[build-course] Topics sin unidad:", [...unmapped]);
}

// De-duplicate by id (shouldn't happen for Permiso B but defensive)
const byId = new Map();
for (const q of questions) byId.set(q.id, q);
const deduped = [...byId.values()];

const course = {
  id: "permiso-b",
  language: "es",
  name: "Permiso B",
  version: 1,
  generatedAt: new Date().toISOString(),
  units: UNITS.map(({ topics, ...u }) => u), // hide topic mapping from runtime
  questions: deduped,
};

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(course), "utf8");

const perUnit = Object.fromEntries(
  UNITS.map((u) => [u.id, deduped.filter((q) => q.unitId === u.id).length]),
);
console.log(
  `[build-course] ${deduped.length} questions in ${UNITS.length} units →`,
  perUnit,
);
console.log(`[build-course] written: ${OUT}`);
