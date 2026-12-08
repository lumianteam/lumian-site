// Exports the site's current team + placeholder portfolios to seed/team.json,
// so the database starts with exactly what the site shows today.
// Run from the repo root:  node backend/scripts/export-seed.mjs
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const root = process.cwd();
const load = (rel, cache = {}) => {
  const file = path.join(root, rel);
  if (cache[file]) return cache[file].exports;
  const src = fs.readFileSync(file, "utf8");
  const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const mod = { exports: {} };
  cache[file] = mod;
  const req = (spec) => load(path.join(path.dirname(rel), spec.replace(/^\.\//, "") + ".ts"), cache);
  new Function("exports", "require", "module", js)(mod.exports, req, mod);
  return mod.exports;
};

const { TEAM } = load("src/data/teamMembers.ts");
const pf = load("src/data/portfolios.ts");
const out = pf.portfolioSlugs().map((slug) => {
  const p = pf.getPortfolio(slug);
  const m = p.member;
  return {
    username: m.id,
    slug,
    data: {
      member: { name: m.name, role: m.role, bio: m.bio, initials: m.initials, accent: m.accent, number: m.number, avatar: m.avatar ?? null },
      photo: p.photo ?? null,
      headline: p.headline,
      about: p.about,
      location: p.location,
      since: p.since,
      available: p.available,
      pillars: p.pillars,
      links: p.links,
      skills: p.skills,
      tools: p.tools,
      experience: p.experience,
      terminal: p.terminal,
      quote: p.quote,
    },
  };
});
fs.writeFileSync(path.join(root, "backend/seed/team.json"), JSON.stringify(out, null, 2) + "\n");
console.log(`wrote ${out.length} portfolios (team of ${TEAM.length})`);
