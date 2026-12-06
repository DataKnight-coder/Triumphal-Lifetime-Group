import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const origin = process.env.WORDPRESS_API_URL?.replace(/\/+$/, "");
const username = process.env.WORDPRESS_USERNAME;
const password = process.env.WORDPRESS_APPLICATION_PASSWORD;
if (!origin?.startsWith("https://") || !username || !password) {
  throw new Error("Set the WordPress origin and application credentials before taking a snapshot.");
}

const headers = {
  Accept: "application/json",
  Authorization: `Basic ${Buffer.from(`${username}:${password}`).toString("base64")}`,
};
async function get(route) {
  const response = await fetch(`${origin}/wp-json/wp/v2/${route}`, { headers, signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`${route}: HTTP ${response.status}`);
  return { data: await response.json(), totalPages: Number(response.headers.get("x-wp-totalpages") || 1) };
}

const user = (await get("users/me?context=edit")).data;
if (!user?.capabilities?.edit_posts) throw new Error("Authenticated account lacks content editing permissions.");

const collections = ["site-pages", "services", "leadership", "faqs", "foundation", "pages"];
const snapshot = { capturedAt: new Date().toISOString(), origin, user: { id: user.id, name: user.name, roles: user.roles }, collections: {} };
for (const collection of collections) {
  const records = [];
  for (const status of ["publish", "draft", "pending", "private", "future"]) {
    const first = await get(`${collection}?context=edit&status=${status}&per_page=100&page=1`);
    records.push(...first.data);
    for (let page = 2; page <= first.totalPages; page += 1) {
      records.push(...(await get(`${collection}?context=edit&status=${status}&per_page=100&page=${page}`)).data);
    }
  }
  snapshot.collections[collection] = records;
}

const output = path.resolve(".audit-artifacts", `wordpress-content-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
await mkdir(path.dirname(output), { recursive: true });
await writeFile(output, JSON.stringify(snapshot, null, 2), { mode: 0o600 });
console.log(JSON.stringify({ output, user: snapshot.user, counts: Object.fromEntries(Object.entries(snapshot.collections).map(([key, value]) => [key, value.length])) }, null, 2));
