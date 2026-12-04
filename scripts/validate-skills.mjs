import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SKILLS_DIR = path.join(ROOT, "skills");

if (!fs.existsSync(SKILLS_DIR)) {
  console.error("Missing skills/ directory");
  process.exit(1);
}

const skillDirs = fs
  .readdirSync(SKILLS_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name);

if (skillDirs.length === 0) {
  console.error("No skill directories found in skills/");
  process.exit(1);
}

let errors = 0;

for (const dir of skillDirs) {
  const skillPath = path.join(SKILLS_DIR, dir, "SKILL.md");
  if (!fs.existsSync(skillPath)) {
    console.error(`[FAIL] ${dir}: missing SKILL.md`);
    errors++;
    continue;
  }

  const content = fs.readFileSync(skillPath, "utf8");
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) {
    console.error(`[FAIL] ${dir}: missing YAML frontmatter in SKILL.md`);
    errors++;
    continue;
  }

  const fm = match[1];
  const nameMatch = fm.match(/^name:\s*([^\r\n]+)/m);
  const descMatch = fm.match(/^description:\s*([^\r\n]+)/m);
  if (!nameMatch || nameMatch[1].trim() !== dir) {
    console.error(`[FAIL] ${dir}: frontmatter name must match folder '${dir}'`);
    errors++;
  }
  if (!descMatch || !descMatch[1].trim()) {
    console.error(`[FAIL] ${dir}: frontmatter description is required`);
    errors++;
  }

  const localLinks = [...content.matchAll(/\]\(\.\/([^)#]+)(?:#[^)]*)?\)/g)];
  for (const linkMatch of localLinks) {
    const targetPath = path.resolve(SKILLS_DIR, dir, linkMatch[1]);
    if (!fs.existsSync(targetPath)) {
      console.error(`[FAIL] ${dir}: broken relative link ./${linkMatch[1]}`);
      errors++;
    }
  }

  console.log(`[OK] skills/${dir}/SKILL.md (${content.length} bytes)`);
}

for (const requiredFile of ["README.md", "LICENSE", "templates/CLAUDE.md", "templates/.cursorrules"]) {
  if (!fs.existsSync(path.join(ROOT, requiredFile))) {
    console.error(`[FAIL] Missing required file: ${requiredFile}`);
    errors++;
  }
}

if (errors > 0) {
  console.error(`\nValidation failed with ${errors} error(s).`);
  process.exit(1);
}

console.log(`\nValidated ${skillDirs.length} skills successfully.`);
