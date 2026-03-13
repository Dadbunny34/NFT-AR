/**
 * Style Mismatch Detector
 * Identifies style inconsistencies and formatting issues
 */

class StyleMismatchDetector {
  constructor() {
    this.name = 'Style Mismatch Detector';
    this.config = {
      maxLineLength: 100,
      indentSize: 2,
      requireSemicolons: true,
      camelCase: true
    };
  }

  detect(filePath, content, lines) {
    const issues = [];
    
    if (!this.isCodeFile(filePath)) {
      return issues;
    }

    // Check for various style issues
    this.checkLineLengths(lines, issues);
    this.checkIndentation(lines, issues);
    this.checkNamingConventions(filePath, content, lines, issues);
    this.checkTrailingWhitespace(lines, issues);
    this.checkMissingNewlineAtEnd(lines, issues);
    this.checkMultipleBlankLines(lines, issues);

    return issues;
  }

  isCodeFile(filePath) {
    return /\.(js|ts|jsx|tsx|css|scss|html|json)$/i.test(filePath);
  }

  checkLineLengths(lines, issues) {
    lines.forEach((line, index) => {
      if (line.length > this.config.maxLineLength) {
        issues.push({
          type: 'line-too-long',
          severity: 'info',
          message: `Line ${index + 1} exceeds ${this.config.maxLineLength} characters (${line.length})`,
          line: index + 1
        });
      }
    });
  }

  checkIndentation(lines, issues) {
    lines.forEach((line, index) => {
      // Skip empty lines
      if (!line.trim()) return;
      
      // Check for tabs
      if (line.includes('\t')) {
        issues.push({
          type: 'tab-character',
          severity: 'info',
          message: 'Tab character found. Use spaces for indentation.',
          line: index + 1
        });
      }
      
      // Check for inconsistent indentation
      const leadingSpaces = line.match(/^\s*/)[0].length;
      if (leadingSpaces % this.config.indentSize !== 0) {
        issues.push({
          type: 'inconsistent-indentation',
          severity: 'info',
          message: `Inconsistent indentation (${leadingSpaces} spaces). Use multiples of ${this.config.indentSize}.`,
          line: index + 1
        });
      }
    });
  }

  checkNamingConventions(filePath, content, lines, issues) {
    // Check for naming conventions
    const varPattern = /(?:const|let|var)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)/g;
    const funcPattern = /function\s+([a-zA-Z_$][a-zA-Z0-9_$]*)/g;
    const classPattern = /class\s+([a-zA-Z_$][a-zA-Z0-9_$]*)/g;
    
    let match;
    
    // Check variable names
    while ((match = varPattern.exec(content)) !== null) {
      const varName = match[1];
      const line = content.substring(0, match.index).split('\n').length;
      
      // Check for snake_case when camelCase is expected
      if (this.config.camelCase && /_/.test(varName) && !/^[A-Z_]+$/.test(varName)) {
        issues.push({
          type: 'naming-convention',
          severity: 'info',
          message: `Variable "${varName}" uses snake_case. Use camelCase instead.`,
          line: line
        });
      }
      
      // Check for UPPER_CASE constants
      if (/^[A-Z_]+$/.test(varName)) {
        // This is fine for constants
        continue;
      }
      
      // Check for leading/trailing underscores
      if (varName.startsWith('_') || varName.endsWith('_')) {
        issues.push({
          type: 'naming-convention',
          severity: 'info',
          message: `Variable "${varName}" has leading or trailing underscore.`,
          line: line
        });
      }
    }
    
    // Check function names
    while ((match = funcPattern.exec(content)) !== null) {
      const funcName = match[1];
      const line = content.substring(0, match.index).split('\n').length;
      
      if (this.config.camelCase && /_/.test(funcName) && !/^[A-Z_]+$/.test(funcName)) {
        issues.push({
          type: 'naming-convention',
          severity: 'info',
          message: `Function "${funcName}" uses snake_case. Use camelCase instead.`,
          line: line
        });
      }
    }
    
    // Check class names
    while ((match = classPattern.exec(content)) !== null) {
      const className = match[1];
      const line = content.substring(0, match.index).split('\n').length;
      
      // Class names should be PascalCase
      if (!/^[A-Z][a-zA-Z0-9]*$/.test(className)) {
        issues.push({
          type: 'naming-convention',
          severity: 'info',
          message: `Class "${className}" should use PascalCase.`,
          line: line
        });
      }
    }
  }

  checkTrailingWhitespace(lines, issues) {
    lines.forEach((line, index) => {
      if (/\s+$/.test(line)) {
        issues.push({
          type: 'trailing-whitespace',
          severity: 'info',
          message: 'Line has trailing whitespace',
          line: index + 1
        });
      }
    });
  }

  checkMissingNewlineAtEnd(lines, issues) {
    const lastLine = lines[lines.length - 1];
    if (lastLine && !lastLine.endsWith('\n') && lastLine.trim() !== '') {
      issues.push({
        type: 'missing-newline-at-end',
        severity: 'info',
        message: 'File should end with a newline',
        line: lines.length
      });
    }
  }

  checkMultipleBlankLines(lines, issues) {
    let consecutiveBlankLines = 0;
    
    lines.forEach((line, index) => {
      if (line.trim() === '') {
        consecutiveBlankLines++;
        if (consecutiveBlankLines > 2) {
          issues.push({
            type: 'excessive-blank-lines',
            severity: 'info',
            message: 'Too many consecutive blank lines',
            line: index + 1
          });
        }
      } else {
        consecutiveBlankLines = 0;
      }
    });
  }
}

module.exports = { StyleMismatchDetector };