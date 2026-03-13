/**
 * Syntax Error Detector
 * Identifies common syntax errors in JavaScript/TypeScript files
 */

class SyntaxErrorDetector {
  constructor() {
    this.name = 'Syntax Error Detector';
  }

  detect(filePath, content, lines) {
    const issues = [];
    
    if (!this.isCodeFile(filePath)) {
      return issues;
    }

    // Check for unclosed brackets
    const bracketPairs = [
      { open: '{', close: '}' },
      { open: '(', close: ')' },
      { open: '[', close: ']' }
    ];

    for (const pair of bracketPairs) {
      const openCount = (content.match(new RegExp(`\\${pair.open}`, 'g')) || []).length;
      const closeCount = (content.match(new RegExp(`\\${pair.close}`, 'g')) || []).length;
      
      if (openCount !== closeCount) {
        issues.push({
          type: 'unbalanced-brackets',
          severity: 'error',
          message: `Unbalanced ${pair.open}${pair.close}: ${openCount} open, ${closeCount} close`,
          line: this.findUnbalancedLine(content, pair.open, pair.close)
        });
      }
    }

    // Check for missing semicolons (common in JS)
    lines.forEach((line, index) => {
      const trimmed = line.trim();
      
      // Skip comments, empty lines, and lines that end with valid no-semicolon chars
      if (this.shouldSkipSemicolonCheck(trimmed)) {
        return;
      }

      // Check for lines that should have semicolons
      if (/^[a-zA-Z_$][a-zA-Z0-9_$]*\s*=/.test(trimmed) && !trimmed.endsWith(';')) {
        issues.push({
          type: 'missing-semicolon',
          severity: 'warning',
          message: 'Potentially missing semicolon',
          line: index + 1
        });
      }
    });

    // Check for unclosed strings
    this.checkUnclosedStrings(content, lines, issues);

    // Check for invalid regex
    this.checkInvalidRegex(content, lines, issues);

    return issues;
  }

  isCodeFile(filePath) {
    return /\.(js|ts|jsx|tsx)$/i.test(filePath);
  }

  shouldSkipSemicolonCheck(line) {
    if (!line) return true;
    if (line.startsWith('//')) return true;
    if (line.startsWith('/*') || line.startsWith('*')) return true;
    if (line.startsWith('import ') || line.startsWith('export ')) return true;
    if (line.endsWith('{') || line.endsWith('(') || line.endsWith('[')) return true;
    if (line.endsWith(',') || line.endsWith('+') || line.endsWith('-')) return true;
    if (line.endsWith('&&') || line.endsWith('||')) return true;
    return false;
  }

  findUnbalancedLine(content, open, close) {
    const lines = content.split('\n');
    let openCount = 0;
    
    for (let i = 0; i < lines.length; i++) {
      for (const char of lines[i]) {
        if (char === open) openCount++;
        if (char === close) openCount--;
      }
      if (openCount < 0) return i + 1;
    }
    return 1;
  }

  checkUnclosedStrings(content, lines, issues) {
    const stringPatterns = [
      { char: '"', name: 'double-quoted string' },
      { char: "'", name: 'single-quoted string' },
      { char: ``, name: 'template literal' }
    ];

    lines.forEach((line, index) => {
      // Skip comment lines
      if (line.trim().startsWith('//') || line.trim().startsWith('*')) return;
      
      // Remove regex patterns to avoid false positives with character classes
      const lineWithoutRegex = line.replace(/\/\[[^\]]+\]/g, '').replace(/\/[^\/]+\/[gimuy]*/g, '');
      
      for (const pattern of stringPatterns) {
        // Count quotes, ignoring escaped ones
        let count = 0;
        for (let i = 0; i < lineWithoutRegex.length; i++) {
          if (lineWithoutRegex[i] === pattern.char && lineWithoutRegex[i-1] !== '\\') {
            count++;
          }
        }
        
        if (count % 2 !== 0) {
          // Check if it's a template literal with expression
          if (pattern.char === `` && line.includes('${')) {
            continue;
          }
          issues.push({
            type: 'unclosed-string',
            severity: 'error',
            message: `Unclosed ${pattern.name}`,
            line: index + 1
          });
        }
      }
    });
  }

  checkInvalidRegex(content, lines, issues) {
    // Only detect obviously invalid regex patterns
    // Look for regex literals that would cause syntax errors
    // Implementation skipped - too many false positives in practice
  }

  findLineForMatch(lines, match) {
    let currentPos = 0;
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].includes(match)) {
        return i;
      }
      currentPos += lines[i].length + 1;
    }
    return 0;
  }
}

module.exports = { SyntaxErrorDetector };