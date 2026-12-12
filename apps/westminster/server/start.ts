import { readFileSync, readdirSync } from "node:fs";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { court, host, port, origin } from "./court.js";

const root = fileURLToPath(new URL("../", import.meta.url));
const types: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".json": "application/json",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};
try {
  const app = court(join(root, ".data/reigns.json"), process.env);
  // Register only the built game files. Never expose the checkout or save directory.
  function assets(dir: string, prefix = "") {
    for (const item of readdirSync(dir, { withFileTypes: true })) {
      const file = join(dir, item.name);
      const path = prefix + "/" + item.name;
      const mime = types[extname(item.name)];
      if (item.isDirectory()) assets(file, path);
      else if (item.isFile() && mime) {
        const bytes = readFileSync(file);
        app.get(path === "/index.html" ? "/" : path, (_req, reply) =>
          reply.type(mime).send(bytes),
        );
      }
    }
  }
  assets(join(root, "dist"));
  await app.listen({ host, port });
  console.log("Play The Court at " + origin + "  ·  Ctrl+C to stop");
} catch {
  console.error(
    "Could not open The Court. Check the local save, build and port " +
      port +
      ".",
  );
  process.exitCode = 1;
}
