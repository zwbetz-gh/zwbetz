import { parseYAML } from "confbox";
import { z } from "zod/mini";

export const pageFrontmatterSchema = z.object({
  title: z.string().check(z.refine((title) => title.trim().length > 0)),
});

const wikiFrontmatterSchema = z.extend(pageFrontmatterSchema, {
  date: z.iso.date(),
});

export function parseWikiFrontmatter({
  source,
  path,
}: {
  source: string;
  path: string;
}): z.infer<typeof wikiFrontmatterSchema> {
  try {
    return wikiFrontmatterSchema.parse(parseYAML(source));
  } catch (cause) {
    throw new Error(`Invalid wiki frontmatter: ${path}`, { cause });
  }
}
