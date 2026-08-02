const fs = require('fs');
const path = require('path');

const content = fs.readFileSync('src/lib/templates.ts', 'utf-8');

const startIdx = content.indexOf('export const TEMPLATES: Template[] = [');
if (startIdx === -1) {
  console.log("No match found");
  process.exit(1);
}

const arrayStart = content.indexOf('[', startIdx);
const arrayEnd = content.lastIndexOf(']');
const arrayStr = content.substring(arrayStart, arrayEnd + 1);

let templates;
try {
  templates = eval(arrayStr);
} catch (e) {
  console.log("Eval failed:", e);
  process.exit(1);
}

console.log("Found " + templates.length + " templates");

const categoryMap = {};
for (const t of templates) {
  let cat = t.category.replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase();
  // Strip trailing dash
  if (cat.endsWith('-')) cat = cat.slice(0, -1);
  if (!categoryMap[cat]) categoryMap[cat] = [];
  categoryMap[cat].push(t);
}

const outDir = 'src/lib/templates';
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

let indexContent = `// ─── Built-in Form Templates ──────────────────────────────────────────────────

export type TemplateField = {
  id: string
  type: string
  label: string
  placeholder?: string
  required?: boolean
  width?: "full" | "half"
  options?: string[]
  step?: number
  [key: string]: any
}

export type Template = {
  id: string
  name: string
  description: string
  category: string
  icon: string
  fieldCount: number
  fields: TemplateField[]
  plan: "free" | "paid"
  tags?: string[]
  [key: string]: any
}

export const TEMPLATE_CATEGORIES = [
  { id: "all",         label: "All Templates",    emoji: "FolderArchive" },
  { id: "contact",     label: "Contact & Leads",  emoji: "Mail" },
  { id: "survey",      label: "Surveys",          emoji: "BarChart2" },
  { id: "event",       label: "Events",           emoji: "Ticket" },
  { id: "job",         label: "Jobs & HR",        emoji: "Briefcase" },
  { id: "order",       label: "Orders",           emoji: "ShoppingCart" },
  { id: "feedback",    label: "Feedback",         emoji: "Star" },
  { id: "healthcare",  label: "Healthcare",       emoji: "Activity" },
]

`;

const imports = [];
const allVarNames = [];

for (const cat in categoryMap) {
  const tpls = categoryMap[cat];
  const varName = cat.replace(/-/g, '_').toUpperCase() + "_TEMPLATES";
  allVarNames.push(varName);
  imports.push(`import { ${varName} } from "./${cat}";`);
  
  let fileContent = `import { Template } from "./index";\n\n`;
  fileContent += `export const ${varName}: Template[] = ${JSON.stringify(tpls, null, 2)};\n`;
  
  fs.writeFileSync(path.join(outDir, cat + '.ts'), fileContent, 'utf-8');
}

indexContent += imports.join('\n') + '\n\n';
indexContent += 'export const TEMPLATES: Template[] = [\n';
for (const varName of allVarNames) {
  indexContent += `  ...${varName},\n`;
}
indexContent += '];\n';

fs.writeFileSync(path.join(outDir, 'index.ts'), indexContent, 'utf-8');

fs.renameSync('src/lib/templates.ts', 'src/lib/templates_old.ts');
console.log("Templates successfully split!");
