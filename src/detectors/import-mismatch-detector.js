/**
 * Import Mismatch Detector
 * Identifies mismatches between imports and exports
 */

const fs = require('fs');
const path = require('path');

class ImportMismatchDetector {
  constructor() {
    this.name = 'Import Mismatch Detector';
    this.scannedFiles = new Map();
  }

  detect(filePath, content, lines) {
    const issues = [];
    
    if (!this.isCodeFile(filePath)) {
      return issues;
    }

    // Detect various import/export mismatches
    this.checkUnusedImports(filePath, content, lines, issues);
    this.checkMissingImports(filePath, content, lines, issues);
    this.checkCircularDependencies(filePath, content, issues);
    this.checkDuplicateImports(filePath, content, lines, issues);

    return issues;
  }

  isCodeFile(filePath) {
    return /\.(js|ts|jsx|tsx)$/i.test(filePath);
  }

  checkUnusedImports(filePath, content, lines, issues) {
    // Match import statements
    const importRegex = /import\s+(?:(\{[^}]+\})|(\*\s+as\s+\w+)|(\w+))\s+from\s+['"]([^'"]+)['"]/g;
    const imports = [];
    let match;
    
    while ((match = importRegex.exec(content)) !== null) {
      const importedNames = match[1] || match[2] || match[3];
      const source = match[4];
      
      if (match[1]) {
        // Named imports: import { foo, bar } from 'module'
        const names = match[1].replace(/[{}\s]/g, '').split(',');
        for (const name of names) {
          imports.push({ name: name.trim(), source, line: this.getLineNumber(content, match.index) });
        }
      } else if (match[2]) {
        // Namespace import: import * as foo from 'module'
        const name = match[2].replace(/\*\s+as\s+/, '').trim();
        imports.push({ name, source, line: this.getLineNumber(content, match.index) });
      } else if (match[3]) {
        // Default import: import foo from 'module'
        imports.push({ name: match[3].trim(), source, line: this.getLineNumber(content, match.index) });
      }
    }

    // Check if imports are used
    for (const imp of imports) {
      // Remove the import statement from content for checking
      const contentWithoutImport = content.replace(new RegExp(`import[^;]*${imp.name}[^;]*;`, 'g'), '');
      
      // Check if the imported name is used (excluding the import statement itself)
      const usagePattern = new RegExp(`\\b${imp.name}\\b`);
      if (!usagePattern.test(contentWithoutImport)) {
        issues.push({
          type: 'unused-import',
          severity: 'warning',
          message: `Unused import: "${imp.name}" from "${imp.source}"`,
          line: imp.line
        });
      }
    }
  }

  checkMissingImports(filePath, content, lines, issues) {
    // Find identifiers that look like they should be imported
    const usedIdentifiers = [];
    
    // Match function calls and variable usage
    const usageRegex = /\b([A-Z][a-zA-Z0-9]*)\b/g;
    let match;
    
    while ((match = usageRegex.exec(content)) !== null) {
      const name = match[1];
      const line = this.getLineNumber(content, match.index);
      
      // Skip if it's defined in the same file
      if (this.isDefinedLocally(content, name)) {
        continue;
      }
      
      // Skip if it's already imported
      if (this.isImported(content, name)) {
        continue;
      }
      
      // Skip common globals
      if (this.isCommonGlobal(name)) {
        continue;
      }
      
      usedIdentifiers.push({ name, line });
    }

    for (const identifier of usedIdentifiers) {
      issues.push({
        type: 'potential-missing-import',
        severity: 'info',
        message: `Potentially missing import for "${identifier.name}"`,
        line: identifier.line
      });
    }
  }

  checkCircularDependencies(filePath, content, issues) {
    // Simple circular dependency detection
    const importRegex = /import\s+.*?\s+from\s+['"](\.\/[^'"]+|\.\.\/[^'"]+)['"]/g;
    const imports = [];
    let match;
    
    while ((match = importRegex.exec(content)) !== null) {
      const importPath = match[1];
      const resolvedPath = this.resolveImportPath(filePath, importPath);
      
      if (resolvedPath && fs.existsSync(resolvedPath)) {
        const importedContent = fs.readFileSync(resolvedPath, 'utf-8');
        
        // Check if imported file imports back to current file
        const currentFileName = path.basename(filePath, path.extname(filePath));
        const backImportPattern = new RegExp(`import\\s+.*?\\s+from\\s+['"](.*?${currentFileName})['"]`);
        
        if (backImportPattern.test(importedContent)) {
          issues.push({
            type: 'circular-dependency',
            severity: 'warning',
            message: `Potential circular dependency with "${importPath}"`,
            line: this.getLineNumber(content, match.index)
          });
        }
      }
    }
  }

  checkDuplicateImports(filePath, content, lines, issues) {
    const importRegex = /import\s+.*?\s+from\s+['"]([^'"]+)['"]/g;
    const sources = new Map();
    let match;
    
    while ((match = importRegex.exec(content)) !== null) {
      const source = match[1];
      const line = this.getLineNumber(content, match.index);
      
      if (sources.has(source)) {
        issues.push({
          type: 'duplicate-import',
          severity: 'warning',
          message: `Duplicate import from "${source}"`,
          line: line
        });
      } else {
        sources.set(source, line);
      }
    }
  }

  getLineNumber(content, index) {
    const lines = content.substring(0, index).split('\n');
    return lines.length;
  }

  isDefinedLocally(content, name) {
    const patterns = [
      new RegExp(`(const|let|var|function|class)\\s+${name}\\b`),
      new RegExp(`export\\s+(default\\s+)?(const|let|var|function|class)\\s+${name}\\b`),
    ];
    return patterns.some(p => p.test(content));
  }

  isImported(content, name) {
    const importPatterns = [
      new RegExp(`import\\s+\\{[^}]*\\b${name}\\b[^}]*\\}`),
      new RegExp(`import\\s+\\*\\s+as\\s+${name}\\b`),
      new RegExp(`import\\s+${name}\\s+from`)
    ];
    return importPatterns.some(p => p.test(content));
  }

  isCommonGlobal(name) {
    const globals = [
      'Array', 'Object', 'String', 'Number', 'Boolean', 'Date', 'RegExp',
      'Math', 'JSON', 'Promise', 'Set', 'Map', 'WeakMap', 'WeakSet',
      'Error', 'TypeError', 'ReferenceError', 'SyntaxError',
      'console', 'window', 'document', 'process', 'Buffer',
      'require', 'module', 'exports', 'global', 'undefined',
      'parseInt', 'parseFloat', 'isNaN', 'isFinite',
      'encodeURI', 'decodeURI', 'encodeURIComponent', 'decodeURIComponent',
      'escape', 'unescape', 'eval', 'isNaN', 'isFinite',
      'Intl', 'Reflect', 'Proxy', 'Symbol', 'BigInt',
      'Atomics', 'SharedArrayBuffer', 'DataView', 'Float32Array',
      'Float64Array', 'Int8Array', 'Int16Array', 'Int32Array',
      'Uint8Array', 'Uint16Array', 'Uint32Array', 'Uint8ClampedArray'
    ];
    return globals.includes(name);
  }

  resolveImportPath(currentFile, importPath) {
    const dir = path.dirname(currentFile);
    const extensions = ['', '.js', '.ts', '.jsx', '.tsx', '.json'];
    
    for (const ext of extensions) {
      const fullPath = path.resolve(dir, importPath + ext);
      if (fs.existsSync(fullPath)) {
        return fullPath;
      }
      
      // Check for index files
      const indexPath = path.resolve(dir, importPath, `index${ext}`);
      if (fs.existsSync(indexPath)) {
        return indexPath;
      }
    }
    
    return null;
  }
}

module.exports = { ImportMismatchDetector };