import { normalizeStaticExport } from "./lib/normalize-static-export.mjs";

const count = await normalizeStaticExport("out");
console.log(`Static export ready: ${count} Windows segment payload paths normalized.`);
