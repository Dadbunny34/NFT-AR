/**
 * Repository Scanner - Main scanning engine
 * Detects errors, mismatches, and bugs in codebase
 */

const fs = require('fs');
const path = require('path');
const { SyntaxErrorDetector } = require('./detectors/syntax-error-detector');
const { ImportMismatchDetector } = require('./detectors/import-mismatch-detector');
const { SecurityBugDetector } = require('./detectors/security-bug-detector');
const { LogicBugDetector } = require('./detectors/logic-bug-detector');
const { StyleMismatchDetector } = require('./detectors/style-mismatch-detector');

class RepositoryScanner {
  constructor(options = {}) {
    this.options = {
      include: options.include || ['**/*.js', '**/*.ts', '**/*.jsx', '**/*.tsx', '**/*.json'],
      exclude: options.exclude || ['node_modules/**', '.git/**', 'dist/**', 'build/**', '.observation/**'],
      severity: options.severity || ['error', 'warning', 'info'],
      ...options
    };
    
    this.detectors = [
      new SyntaxErrorDetector(),
      new ImportMismatchDetector(),
      new SecurityBugDetector(),
      new LogicBugDetector(),
      new StyleMismatchDetector()
    ];
    
    this.issues = [];
  }

  /**
   * Scan the entire repository
   */
  async scan(targetPath = '.') {
    this.issues = [];
    const files = await this.getFiles(targetPath);
    
    for (const file of files) {
      await this.scanFile(file);
    }
    
    return this.generateReport();
  }

  /**
   * Get all files matching include/exclude patterns
   */
  async getFiles(dir) {
    const files = [];
    
    const traverse = async (currentPath) => {
      const entries = await fs.promises.readdir(currentPath, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = path.join(currentPath, entry.name);
        const relativePath = path.relative(dir, fullPath);
        
        // Check exclude patterns
        if (this.shouldExclude(relativePath)) {
          continue;
        }
        
        if (entry.isDirectory()) {
          await traverse(fullPath);
        } else if (this.shouldInclude(relativePath)) {
          files.push(fullPath);
        }
      }
    };
    
    await traverse(dir);
    return files;
  }

  /**
   * Check if path matches exclude patterns
   */
  shouldExclude(relativePath) {
    return this.options.exclude.some(pattern => {
      const regex = this.patternToRegex(pattern);
      return regex.test(relativePath);
    });
  }

  /**
   * Check if path matches include patterns
   */
  shouldInclude(relativePath) {
    return this.options.include.some(pattern => {
      const regex = this.patternToRegex(pattern);
      return regex.test(relativePath);
    });
  }

  /**
   * Convert glob pattern to regex
   */
  patternToRegex(pattern) {
    const escaped = pattern
      .replace(/\*\*\//g, '{{GLOBSTAR_SLASH}}')
      .replace(/\*\*/g, '.*')
      .replace(/\*/g, '[^/]*')
      .replace(/\?/g, '.')
      .replace(/\{\{GLOBSTAR_SLASH\}\}/g, '(.*/)?');
    return new RegExp('^' + escaped + '$');
  }

  /**
   * Scan a single file
   */
  async scanFile(filePath) {
    try {
      const content = await fs.promises.readFile(filePath, 'utf-8');
      const lines = content.split('\n');
      
      for (const detector of this.detectors) {
        const detected = detector.detect(filePath, content, lines);
        
        for (const issue of detected) {
          if (this.options.severity.includes(issue.severity)) {
            this.issues.push({
              ...issue,
              file: filePath,
              line: issue.line || 1,
              column: issue.column || 1
            });
          }
        }
      }
    } catch (error) {
      this.issues.push({
        type: 'file-error',
        severity: 'error',
        file: filePath,
        message: `Failed to scan file: ${error.message}`,
        line: 1,
        column: 1
      });
    }
  }

  /**
   * Generate scan report
   */
  generateReport() {
    const summary = {
      total: this.issues.length,
      errors: this.issues.filter(i => i.severity === 'error').length,
      warnings: this.issues.filter(i => i.severity === 'warning').length,
      info: this.issues.filter(i => i.severity === 'info').length
    };
    
    const byType = {};
    for (const issue of this.issues) {
      byType[issue.type] = (byType[issue.type] || 0) + 1;
    }
    
    return {
      summary,
      byType,
      issues: this.issues.sort((a, b) => {
        const severityOrder = { error: 0, warning: 1, info: 2 };
        if (severityOrder[a.severity] !== severityOrder[b.severity]) {
          return severityOrder[a.severity] - severityOrder[b.severity];
        }
        return a.file.localeCompare(b.file);
      })
    };
  }
}

module.exports = { RepositoryScanner };