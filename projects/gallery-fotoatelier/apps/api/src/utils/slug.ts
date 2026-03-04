const ID_CHARS = 'abcdefghijklmnopqrstuvwxyz0123456789';

export function generateId(): string {
  let id = '';
  for (let i = 0; i < 8; i++) {
    id += ID_CHARS[Math.floor(Math.random() * ID_CHARS.length)];
  }
  return id;
}

export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyModel = { exists(filter: Record<string, unknown>): Promise<any> };

/** Check MongoDB collection for slug uniqueness and append suffix if needed */
export async function ensureUniqueSlug(
  slug: string,
  model: AnyModel,
  excludeId?: string,
): Promise<string> {
  const filter: Record<string, unknown> = { slug };
  if (excludeId) filter._id = { $ne: excludeId };

  const exists = await model.exists(filter);
  if (!exists) return slug;

  let i = 2;
  while (true) {
    const candidate = `${slug}-${i}`;
    const filterC: Record<string, unknown> = { slug: candidate };
    if (excludeId) filterC._id = { $ne: excludeId };
    const existsC = await model.exists(filterC);
    if (!existsC) return candidate;
    i++;
  }
}
