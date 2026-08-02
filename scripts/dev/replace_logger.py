import os
import re

directories = ["src/app/api", "src/lib", "src/actions"]

for d in directories:
    for root, dirs, files in os.walk(d):
        for file in files:
            if file.endswith(".ts") or file.endswith(".tsx"):
                path = os.path.join(root, file)
                if "logger.ts" in path: continue
                with open(path, "r", encoding="utf-8") as f:
                    content = f.read()
                
                # Check if it has console.
                if re.search(r'console\.(error|log|warn|info)\(', content):
                    content = re.sub(r'console\.error\(', 'logger.error(', content)
                    content = re.sub(r'console\.log\(', 'logger.info(', content)
                    content = re.sub(r'console\.warn\(', 'logger.warn(', content)
                    content = re.sub(r'console\.info\(', 'logger.info(', content)
                    
                    if 'import { logger }' not in content:
                        content = 'import { logger } from "@/lib/logger"\n' + content
                        
                    with open(path, "w", encoding="utf-8") as f:
                        f.write(content)
                    print(f"Updated {path}")
