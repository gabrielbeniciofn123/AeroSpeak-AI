import { constants } from "node:fs";
import { copyFile, readdir, readFile } from "node:fs/promises";
import path from "node:path";

/**
 * Next.js 16 can export segment payloads as nested paths on Windows while its
 * client requests dot-separated filenames. Keep the original files and provide
 * the matching flat names. This is a no-op when the upstream export is correct.
 * https://github.com/vercel/next.js/issues/85374
 */
export async function normalizeStaticExport(directory) {
  const root = path.resolve(directory);
  let copied = 0;
  async function visit(current) {
    for (const entry of await readdir(current, { withFileTypes: true })) {
      const source = path.join(current, entry.name);
      if (entry.isDirectory()) {
        await visit(source);
        continue;
      }
      if (!entry.isFile() || !entry.name.endsWith(".txt")) continue;
      const parts = path.relative(root, source).split(path.sep);
      const index = parts.slice(0, -1).findIndex((part) => part.startsWith("__next."));
      if (index < 0) continue;
      const destination = path.join(root, ...parts.slice(0, index), parts.slice(index).join("."));
      if (!destination.startsWith(root + path.sep)) throw new Error("Invalid export destination");
      try {
        await copyFile(source, destination, constants.COPYFILE_EXCL);
        copied += 1;
      } catch (error) {
        if (error.code !== "EEXIST") throw error;
        const [existing, payload] = await Promise.all([readFile(destination), readFile(source)]);
        if (!existing.equals(payload))
          throw new Error(`Conflicting segment payload: ${destination}`);
      }
    }
  }
  await visit(root);
  return copied;
}
