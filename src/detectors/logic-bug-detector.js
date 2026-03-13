/**
 * Logic Bug Detector
 * Identifies common logic errors and bugs
 */

class LogicBugDetector {
  constructor() {
    this.name = 'Logic Bug Detector';
  }

  detect(filePath, content, lines) {
    const issues = [];
    
    if (!this.isCodeFile(filePath)) {
      return issues;
    }

    // Check for various logic bugs
    this.checkEqualityIssues(content, lines, issues);
    this.checkNullChecks(content, lines, issues);
    this.checkUnreachableCode(content, lines, issues);
    this.checkInfiniteLoops(content, lines, issues);
    this.checkVariableShadowing(content, lines, issues);
    this.checkUndefinedReturns(content, lines, issues);
    this.checkTypeCoercionBugs(content, lines, issues);

    return issues;
  }

  isCodeFile(filePath) {
    return /\.(js|ts|jsx|tsx)$/i.test(filePath);
  }

  checkEqualityIssues(content, lines, issues) {
    // Check for loose equality that might cause bugs
    const looseEqualityPatterns = [
      { pattern: /==\s*(null|undefined)/, ok: true }, // == null is actually fine
      { pattern: /(null|undefined)\s*==/, ok: true },
      { pattern: /==\s*(true|false)/, ok: false, message: 'Using loose equality with boolean. Use === instead.' },
      { pattern: /(true|false)\s*==/, ok: false, message: 'Using loose equality with boolean. Use === instead.' },
      { pattern: /==\s*[0-9]/, ok: false, message: 'Using loose equality with number. Use === instead.' },
      { pattern: /[0-9]\s*==/, ok: false, message: 'Using loose equality with number. Use === instead.' },
      { pattern: /==\s*["']/, ok: false, message: 'Using loose equality with string. Use === instead.' },
      { pattern: /["']\s*==/, ok: false, message: 'Using loose equality with string. Use === instead.' },
    ];

    lines.forEach((line, index) => {
      // Skip comments
      const codeOnly = line.replace(/\/\/.*$/, '').replace(/\/\*.*?\*\//g, '');
      
      for (const { pattern, ok, message } of looseEqualityPatterns) {
        if (!ok && pattern.test(codeOnly)) {
          issues.push({
            type: 'loose-equality',
            severity: 'warning',
            message: message || 'Using loose equality (==). Consider using strict equality (===) to avoid type coercion bugs.',
            line: index + 1
          });
        }
      }
    });
  }

  checkNullChecks(content, lines, issues) {
    // Check for potentially incorrect null checks
    lines.forEach((line, index) => {
      const codeOnly = line.replace(/\/\/.*$/, '');
      
      // Check for typeof checks that might be incorrect
      if (/typeof\s+\w+\s*===?\s*["']undefined["']/.test(codeOnly)) {
        // This is fine, but check if variable is declared
        const varMatch = codeOnly.match(/typeof\s+(\w+)/);
        if (varMatch) {
          const varName = varMatch[1];
          // Check if variable might be undeclared
          const varDeclaration = new RegExp(`(const|let|var)\\s+${varName}\\b`);
          if (!varDeclaration.test(content)) {
            issues.push({
              type: 'undeclared-variable-check',
              severity: 'info',
              message: `Checking typeof undeclared variable "${varName}". Consider declaring the variable first.`,
              line: index + 1
            });
          }
        }
      }
    });
  }

  checkUnreachableCode(content, lines, issues) {
    // Check for code after return statements
    let inFunction = false;
    let braceDepth = 0;
    let foundReturn = false;

    lines.forEach((line, index) => {
      const codeOnly = line.replace(/\/\/.*$/, '').trim();
      
      // Track function boundaries (simplified)
      if (/function\s+\w*\s*\(/.test(codeOnly) || /=>\s*\{/.test(codeOnly)) {
        inFunction = true;
        foundReturn = false;
      }
      
      if (inFunction) {
        // Track braces
        braceDepth += (codeOnly.match(/\{/g) || []).length;
        braceDepth -= (codeOnly.match(/\}/g) || []).length;
        
        if (/^return\b/.test(codeOnly) && !/return\s+\{/.test(codeOnly)) {
          foundReturn = true;
        } else if (foundReturn && codeOnly && !codeOnly.startsWith('}') && !codeOnly.startsWith('//')) {
          issues.push({
            type: 'unreachable-code',
            severity: 'warning',
            message: 'Code after return statement may be unreachable',
            line: index + 1
          });
          foundReturn = false; // Only report once per return
        }
        
        if (braceDepth <= 0) {
          inFunction = false;
          foundReturn = false;
        }
      }
    });
  }

  checkInfiniteLoops(content, lines, issues) {
    // Check for potential infinite loops
    let inLoop = false;
    let loopStartLine = 0;
    let loopBraceDepth = 0;
    let hasBreakOrReturn = false;
    let modifiesCondition = false;

    lines.forEach((line, index) => {
      const codeOnly = line.replace(/\/\/.*$/, '').trim();
      
      // Detect loop start
      const loopMatch = codeOnly.match(/^(while|for)\s*\(/);
      if (loopMatch) {
        inLoop = true;
        loopStartLine = index;
        loopBraceDepth = 0;
        hasBreakOrReturn = false;
        modifiesCondition = false;
      }
      
      if (inLoop) {
        // Track braces to find loop body
        loopBraceDepth += (codeOnly.match(/\{/g) || []).length;
        loopBraceDepth -= (codeOnly.match(/\}/g) || []).length;
        
        // Check for break/return
        if (/\b(break|return)\b/.test(codeOnly)) {
          hasBreakOrReturn = true;
        }
        
        // Check for condition modification (simplified check for i++, i--, etc.)
        if (/\+\+|--|\+=|-=/.test(codeOnly)) {
          modifiesCondition = true;
        }
        
        // If we exited the loop
        if (loopBraceDepth <= 0 && codeOnly.includes('}')) {
          if (!hasBreakOrReturn && !modifiesCondition) {
            issues.push({
              type: 'potential-infinite-loop',
              severity: 'warning',
              message: 'Potential infinite loop: No break, return, or condition modification detected',
              line: loopStartLine + 1
            });
          }
          inLoop = false;
        }
      }
    });
  }

  checkVariableShadowing(content, lines, issues) {
    // Check for variable shadowing
    const functionRegex = /function\s+(\w+)\s*\([^)]*\)\s*\{/g;
    const varDeclarations = /(?:const|let|var)\s+(\w+)/g;
    
    // Find all top-level variable declarations
    const topLevelVars = new Set();
    let match;
    
    while ((match = varDeclarations.exec(content)) !== null) {
      // Check if this is at the top level (simplified)
      const beforeMatch = content.substring(0, match.index);
      const functionCount = (beforeMatch.match(/function\s+/g) || []).length;
      const braceDepth = (beforeMatch.match(/\{/g) || []).length - (beforeMatch.match(/\}/g) || []).length;
      
      if (braceDepth === 0) {
        topLevelVars.add(match[1]);
      }
    }
    
    // Check for shadowing in functions
    lines.forEach((line, index) => {
      const functionMatch = line.match(/function\s+\w*\s*\(([^)]*)\)/);
      if (functionMatch) {
        const params = functionMatch[1].split(',')
          .map(p => p.trim().split(/\s*=\s*/)[0].trim()) // Handle default params
          .filter(p => p);
        
        for (const param of params) {
          if (topLevelVars.has(param)) {
            issues.push({
              type: 'variable-shadowing',
              severity: 'info',
              message: `Parameter "${param}" shadows top-level variable with same name`,
              line: index + 1
            });
          }
        }
      }
    });
  }

  checkUndefinedReturns(content, lines, issues) {
    // Check for functions that might not return in all code paths
    const functionPattern = /(?:function\s+(\w+)|\(([^)]*)\)\s*=>|\w+\s*\(([^)]*)\)\s*=>)\s*\{/g;
    
    let match;
    while ((match = functionPattern.exec(content)) !== null) {
      const funcName = match[1] || match[2] || match[3] || 'anonymous';
      const funcStart = match.index;
      const funcContent = this.extractFunctionContent(content, funcStart);
      
      // Check if function has return statement
      const hasReturn = /\breturn\b/.test(funcContent);
      // Check if all code paths have return (simplified - just check ending)
      const endsWithReturn = /return\s+[^;]+;\s*\}$/.test(funcContent);
      
      if (hasReturn && !endsWithReturn) {
        const line = content.substring(0, funcStart).split('\n').length;
        issues.push({
          type: 'incomplete-return',
          severity: 'warning',
          message: `Function "${funcName}" may not return a value in all code paths`,
          line: line
        });
      }
    }
  }

  checkTypeCoercionBugs(content, lines, issues) {
    // Check for common type coercion bugs
    lines.forEach((line, index) => {
      const codeOnly = line.replace(/\/\/.*$/, '');
      
      // Check for + with potentially mixed types
      if (/\+\s*["']/.test(codeOnly) || /["']\s*\+/.test(codeOnly)) {
        issues.push({
          type: 'type-coercion',
          severity: 'info',
          message: 'String concatenation with + operator. Ensure both operands are strings.',
          line: index + 1
        });
      }
      
      // Check for array + string
      if (/\w+\s*\+\s*["']/.test(codeOnly) || /["']\s*\+\s*\w+/.test(codeOnly)) {
        issues.push({
          type: 'potential-coercion-bug',
          severity: 'warning',
          message: 'Potential type coercion bug: concatenating variable with string',
          line: index + 1
        });
      }
    });
  }

  extractFunctionContent(content, startIndex) {
    let braceCount = 0;
    let inFunction = false;
    let i = startIndex;
    
    while (i < content.length) {
      if (content[i] === '{') {
        braceCount++;
        inFunction = true;
      } else if (content[i] === '}') {
        braceCount--;
        if (inFunction && braceCount === 0) {
          return content.substring(startIndex, i + 1);
        }
      }
      i++;
    }
    
    return content.substring(startIndex);
  }
}

module.exports = { LogicBugDetector };