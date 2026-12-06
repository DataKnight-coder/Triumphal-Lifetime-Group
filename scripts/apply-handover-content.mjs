import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";

const apply = process.argv.includes("--apply");
const origin = process.env.WORDPRESS_API_URL?.replace(/\/+$/, "");
const username = process.env.WORDPRESS_USERNAME;
const password = process.env.WORDPRESS_APPLICATION_PASSWORD;
if (!origin?.startsWith("https://") || !username || !password) throw new Error("WordPress credentials are required.");
const directory = ".audit-artifacts";
const snapshots = (await readdir(directory)).filter((name) => name.startsWith("wordpress-content-") && name.endsWith(".json")).sort();
if (!snapshots.length) throw new Error("Take a WordPress content snapshot before applying changes.");
const snapshotPath = path.join(directory, snapshots.at(-1));
const backup = JSON.parse(await readFile(snapshotPath, "utf8"));
if (backup.origin !== origin) throw new Error("Snapshot origin does not match production.");
const sourcePages = JSON.parse(await readFile("content/pages/pages.json", "utf8"));
const headers = { Accept: "application/json", "Content-Type": "application/json", Authorization: `Basic ${Buffer.from(`${username}:${password}`).toString("base64")}` };

async function request(collection, id, body) {
  const response = await fetch(`${origin}/wp-json/wp/v2/${collection}/${id}?context=edit`, {
    method: body ? "POST" : "GET",
    headers,
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`${collection}/${id}: HTTP ${response.status} ${(await response.text()).slice(0, 180)}`);
  return response.json();
}
const changes = [];
function queue(collection, slug, body) {
  const old = backup.collections[collection]?.find((record) => record.slug === slug && record.status === "publish");
  if (!old) throw new Error(`Snapshot missing ${collection}/${slug}`);
  changes.push({ collection, slug, id: old.id, modified: old.modified_gmt, body });
}

const pageKeys = {
  "digital-products": ["hero_eyebrow", "hero_description", "hero_image_alt", "intro_heading", "intro_body", "services_heading", "services_intro", "services_items", "cta_heading", "cta_body", "cta_text", "cta_url", "secondary_cta_text", "secondary_cta_url", "disclaimer_heading", "disclaimer_body", "seo_title", "seo_description"],
  "real-estate": ["hero_title", "hero_description", "intro_heading", "intro_body", "services_heading", "services_items", "cta_heading", "cta_body", "cta_text", "cta_url", "secondary_cta_text", "secondary_cta_url", "seo_title", "seo_description"],
  about: ["services_items"],
};
for (const [slug, keys] of Object.entries(pageKeys)) {
  const fields = sourcePages.find((item) => item.slug === slug)?.fields;
  if (!fields) throw new Error(`Missing source page ${slug}`);
  queue("site-pages", slug, { meta: Object.fromEntries(keys.map((key) => [`_tlg_${key}`, fields[key] ?? ""])) });
}
for (const slug of ["terms", "refund-policy"]) {
  const body = sourcePages.find((item) => item.slug === slug)?.body;
  if (!body) throw new Error(`Missing legal page ${slug}`);
  queue("site-pages", slug, { content: body });
}
for (const slug of ["digital-products-learning", "real-estate-advisory"]) {
  const source = matter(await readFile(`content/services/${slug}.md`, "utf8"));
  queue("services", slug, {
    content: source.content.trim(),
    excerpt: source.data.short_description,
    meta: { _tlg_short_description: source.data.short_description, _tlg_cta_text: source.data.cta_text, _tlg_cta_url: source.data.cta_url },
  });
}
const leader = matter(await readFile("content/leadership/adekemi-arike-adedayo.md", "utf8"));
queue("leadership", "adekemi-arike-adedayo", { title: leader.data.name, content: leader.content.trim() });
for (const name of (await readdir("content/faqs")).filter((name) => name.startsWith("digital-learning-") || name.startsWith("real-estate-"))) {
  const source = matter(await readFile(`content/faqs/${name}`, "utf8"));
  queue("faqs", source.data.slug, { title: source.data.question, content: source.content.trim() });
}

const results = [];
for (const change of changes) {
  const current = await request(change.collection, change.id);
  if (current.modified_gmt !== change.modified) throw new Error(`${change.collection}/${change.slug} changed since the snapshot; review before applying.`);
  for (const [key, value] of Object.entries(change.body.meta || {})) {
    const old = backup.collections[change.collection].find((record) => record.id === change.id);
    if (current.meta?.[key] !== old.meta?.[key]) throw new Error(`${change.collection}/${change.slug} metadata changed since the snapshot.`);
  }
  const saved = apply ? await request(change.collection, change.id, change.body) : current;
  if (apply) {
    for (const [key, value] of Object.entries(change.body.meta || {})) {
      if (saved.meta?.[key] !== value) throw new Error(`${change.collection}/${change.slug}: ${key} did not persist.`);
    }
    if (change.body.title && saved.title?.raw !== change.body.title) throw new Error(`${change.collection}/${change.slug}: title did not persist.`);
  }
  results.push({ collection: change.collection, slug: change.slug, id: change.id, status: apply ? "updated" : "ready" });
  console.log(`${apply ? "UPDATED" : "READY"} ${change.collection}/${change.slug}`);
}
if (apply) {
  const logPath = path.join(directory, `handover-content-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  await writeFile(logPath, JSON.stringify({ snapshotPath, appliedAt: new Date().toISOString(), results }, null, 2));
  console.log(`Audit log: ${logPath}`);
}
