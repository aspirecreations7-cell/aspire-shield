const fs = require('fs');
const path = require('path');

const componentsDir = path.join(__dirname, 'src', 'components');
const files = fs.readdirSync(componentsDir).filter(f => f.endsWith('.tsx'));

files.forEach(f => {
  const filePath = path.join(componentsDir, f);
  let content = fs.readFileSync(filePath, 'utf-8');
  let newContent = content;

  // Replace default React import and unused React destructring
  // E.g., `import React, { useState } from 'react';` -> `import { useState } from 'react';`
  newContent = newContent.replace(/import\s+React\s*,\s*\{\s*([^}]+)\s*\}\s+from\s+['"]react['"];?/g, 'import { $1 } from "react";');
  
  // E.g., `import React from 'react';` -> ``
  newContent = newContent.replace(/import\s+React\s+from\s+['"]react['"];?\s*\n?/g, '');
  
  // E.g., `import * as React from 'react';` -> ``
  newContent = newContent.replace(/import\s+\*\s+as\s+React\s+from\s+['"]react['"];?\s*\n?/g, '');

  if (content !== newContent) {
    fs.writeFileSync(filePath, newContent, 'utf-8');
    console.log(`Updated ${f}`);
  }
});

// Also check App.tsx and main.tsx in src
const rootFiles = ['App.tsx', 'main.tsx'];
rootFiles.forEach(f => {
  const filePath = path.join(__dirname, 'src', f);
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf-8');
    let newContent = content.replace(/import\s+React\s*,\s*\{\s*([^}]+)\s*\}\s+from\s+['"]react['"];?/g, 'import { $1 } from "react";');
    newContent = newContent.replace(/import\s+React\s+from\s+['"]react['"];?\s*\n?/g, '');
    newContent = newContent.replace(/import\s+\*\s+as\s+React\s+from\s+['"]react['"];?\s*\n?/g, '');
    if (content !== newContent) {
      fs.writeFileSync(filePath, newContent, 'utf-8');
      console.log(`Updated ${f}`);
    }
  }
});

console.log('Finished updating React imports.');
