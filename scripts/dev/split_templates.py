import os
import re

content = open('src/lib/templates.ts', 'r', encoding='utf-8').read()

start_idx = content.find('export const TEMPLATES: Template[] = [')
start_idx = content.find('[', start_idx)

depth = 0
in_string = False
string_char = ''
escape = False

current_obj_start = -1
templates = []

for i in range(start_idx, len(content)):
    char = content[i]
    
    if escape:
        escape = False
        continue
        
    if char == '\\':
        escape = True
        continue
        
    if in_string:
        if char == string_char:
            in_string = False
        continue
        
    if char in ['"', "'", '`']:
        in_string = True
        string_char = char
        continue

    if char == '{':
        if depth == 1:
            current_obj_start = i
        depth += 1
    elif char == '}':
        depth -= 1
        if depth == 1 and current_obj_start != -1:
            obj_str = content[current_obj_start:i+1]
            templates.append(obj_str)
            current_obj_start = -1
    elif char == '[':
        depth += 1
    elif char == ']':
        depth -= 1
        if depth == 0:
            break

print(f"Found {len(templates)} templates")

from collections import defaultdict
category_map = defaultdict(list)

for t in templates:
    # also handle optional quotes around key
    cat_match = re.search(r'(?:"category"|category)\s*:\s*["\']([^"\']+)["\']', t)
    if cat_match:
        cat = cat_match.group(1)
        # Convert category string (e.g. "Sales & Marketing") to valid filename (e.g. "sales-marketing")
        cat_file = re.sub(r'[^a-zA-Z0-9]+', '-', cat.lower()).strip('-')
        category_map[cat_file].append(t)
    else:
        print("Warning: no category found for a template")

out_dir = 'src/lib/templates'
os.makedirs(out_dir, exist_ok=True)

index_content = """// ─── Built-in Form Templates ──────────────────────────────────────────────────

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

"""

imports = []
all_var_names = []

for cat, tpls in category_map.items():
    var_name = cat.replace('-', '_').upper() + "_TEMPLATES"
    all_var_names.append(var_name)
    imports.append(f'import {{ {var_name} }} from "./{cat}";')
    
    file_content = f'import {{ Template }} from "./index";\n\n'
    file_content += f'export const {var_name}: Template[] = [\n'
    file_content += ',\n'.join(tpls)
    file_content += '\n];\n'
    
    with open(f'{out_dir}/{cat}.ts', 'w', encoding='utf-8') as f:
        f.write(file_content)
        
index_content += '\n'.join(imports) + '\n\n'
index_content += 'export const TEMPLATES: Template[] = [\n'
for var_name in all_var_names:
    index_content += f'  ...{var_name},\n'
index_content += '];\n'

with open(f'{out_dir}/index.ts', 'w', encoding='utf-8') as f:
    f.write(index_content)
    
os.rename('src/lib/templates.ts', 'src/lib/templates_old.ts')
print("Templates successfully split!")
