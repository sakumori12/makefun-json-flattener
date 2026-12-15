import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const NEEDS_QUOTE = /[",\r\n]/;

function cell(value: string): string {
  return NEEDS_QUOTE.test(value) ? '"' + value.split('"').join('""') + '"' : value;
}

function leafText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return JSON.stringify(value);
  return String(value);
}

type Row = Record<string, string>;

function flattenInto(target: Row, value: unknown, path: string, seen: Set<string>): void {
  if (value !== null && typeof value === "object" && !Array.isArray(value)) {
    const obj = value as Record<string, unknown>;
    for (const key in obj) {
      flattenInto(target, obj[key], path === "" ? key : path + "." + key, seen);
    }
    return;
  }
  if (path !== "") {
    target[path] = leafText(value);
    seen.add(path);
  }
}

function toCsv(text: string): string {
  const parsed: unknown = JSON.parse(text);
  const records: unknown[] = Array.isArray(parsed) ? parsed : [parsed];
  const columns = new Set<string>();
  const rows: Row[] = [];
  for (const record of records) {
    const row: Row = Object.create(null);
    flattenInto(row, record, "", columns);
    rows.push(row);
  }
  const sorted = Array.from(columns).sort();
  const lines: string[] = [sorted.map(cell).join(",")];
  for (const row of rows) {
    const cells = new Array<string>(sorted.length);
    for (let i = 0; i < sorted.length; i++) cells[i] = cell(row[sorted[i]] ?? "");
    lines.push(cells.join(","));
  }
  return lines.join("\n") + "\n";
}

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

if (existsSync(inputDir)) {
  mkdirSync(outputDir, { recursive: true });
  for (const name of readdirSync(inputDir)) {
    if (name.endsWith(".in")) {
      const source = readFileSync(inputDir + "/" + name, "utf8");
      writeFileSync(outputDir + "/" + name.slice(0, -3) + ".out", toCsv(source));
    }
  }
} else {
  process.stdout.write(toCsv(readFileSync(0, "utf8")));
}
