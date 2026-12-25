import media from "@/data/media.json";

const local = new Set<string>(media);

/** Photos saved in public/media are served by us; the rest still load from the current site. */
export const mediaUrl = (path: string) => (local.has(path) ? `/media${path}` : `https://impalarealestate.com${path}`);
