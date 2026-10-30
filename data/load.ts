import fs from "node:fs";
import path from "node:path";
import type { Datum } from "./types";

const dir = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));

export function loadAll(): { file: string; datum: Datum }[] {
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .flatMap((file) =>
      (JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")) as Datum[]).map(
        (datum) => ({ file, datum }),
      ),
    );
}
