import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const files = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
  .split("\0")
  .filter(Boolean);
const forbidden = files.filter((file) => {
  const name = file.split("/").at(-1);
  return (
    (name.startsWith(".env") && file !== ".env.example") ||
    /\.(pem|key|p12|pfx|keystore|jks)$/i.test(name) ||
    /(^|\/)(\.local-tools|\.local-state|\.supabase|\.auth)(\/|$)/.test(file) ||
    /^supabase\/(\.temp|\.branches)\//.test(file) ||
    name.startsWith(".dev.vars")
  );
});
if (forbidden.length) throw new Error(`Sensitive/local files are tracked: ${forbidden.join(", ")}`);
if (!files.includes("package-lock.json")) throw new Error("package-lock.json must be versioned");
for (const line of readFileSync(".env.example", "utf8").split(/\r?\n/)) {
  const match = line.match(/^([A-Z][A-Z0-9_]*)=(.*)$/);
  if (!match) continue;
  const [, name, raw] = match;
  const value = raw.trim().replace(/^(["'])(.*)\1$/, "$2");
  const valid =
    !value ||
    (name === "NEXT_PUBLIC_APP_URL" && /^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(value));
  if (!valid) throw new Error(`.env.example must contain an empty placeholder for ${name}`);
}
console.log(
  `Repository checks passed: ${files.length} tracked files; no private environment or key files.`,
);
