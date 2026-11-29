// Boost make.fun's newest posts on X — entrypoint.
// Copies POSTS.json (the four quote posts on X) into the grader's output
// directory, byte for byte, so the two runs the house performs agree exactly.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "POSTS.json");

const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "output");
mkdirSync(outDir, { recursive: true });

const raw = readFileSync(source);
const parsed: unknown = JSON.parse(raw.toString("utf8"));
if (
  typeof parsed !== "object" ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts)
) {
  throw new Error("POSTS.json must be an object with a posts array");
}
const posts = (parsed as { posts: unknown[] }).posts;
if (posts.length === 0 || posts.length > 4) {
  throw new Error("POSTS.json must name between 1 and 4 posts");
}
const handles = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string") {
    throw new Error("every post in POSTS.json must be an x.com URL");
  }
  const match = /^https:\/\/x\.com\/([^/]+)\/status\/([0-9]+)$/.exec(post);
  if (match === null) {
    throw new Error("every post in POSTS.json must be an x.com status URL");
  }
  handles.add(match[1]);
}
if (handles.size !== 1) {
  throw new Error("all posts in POSTS.json must come from one X account");
}
copyFileSync(source, join(outDir, "POSTS.json"));
