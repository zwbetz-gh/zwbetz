import { parseYAML } from "confbox";

export function parseWikiFrontmatter({
  source,
  path,
}: {
  source: string;
  path: string;
}): { title: string; date: string } {
  const invalid = (): Error => new Error(`Invalid wiki frontmatter: ${path}`);
  let fields: unknown;

  try {
    fields = parseYAML(source);
  } catch (cause) {
    throw new Error(`Invalid wiki frontmatter: ${path}`, { cause });
  }

  if (!fields || typeof fields !== "object" || Array.isArray(fields)) {
    throw invalid();
  }

  const { title, date } = fields as Record<string, unknown>;

  if (
    typeof title !== "string" ||
    !title.trim() ||
    typeof date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  ) {
    throw invalid();
  }

  const parsedDate = new Date(`${date}T00:00:00Z`);

  if (
    !Number.isFinite(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== date
  ) {
    throw invalid();
  }

  return { title, date };
}
