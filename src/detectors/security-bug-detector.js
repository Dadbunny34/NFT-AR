/**
 * Security Bug Detector
 * Identifies common security vulnerabilities and bugs
 */

class SecurityBugDetector {
  constructor() {
    this.name = 'Security Bug Detector';
  }

  detect(filePath, content, lines) {
    const issues = [];
    
    if (!this.isCodeFile(filePath)) {
      return issues;
    }

    // Check for various security issues
    this.checkXSSVulnerabilities(content, lines, issues);
    this.checkSQLInjection(content, lines, issues);
    this.checkHardcodedSecrets(content, lines, issues);
    this.checkInsecureRandomness(content, lines, issues);
    this.checkPathTraversal(content, lines, issues);
    this.checkEvalUsage(content, lines, issues);
    this.checkUnsafeDeserialization(content, lines, issues);

    return issues;
  }

  isCodeFile(filePath) {
    return /\.(js|ts|jsx|tsx|py|rb|php)$/i.test(filePath);
  }

  checkXSSVulnerabilities(content, lines, issues) {
    // Check for dangerous innerHTML usage
    const dangerousPatterns = [
      { pattern: /innerHTML\s*=\s*[^;]+/, name: 'innerHTML assignment', severity: 'error' },
      { pattern: /dangerouslySetInnerHTML\s*:\s*\{\s*__html\s*:/, name: 'React dangerouslySetInnerHTML', severity: 'warning' },
      { pattern: /document\.write\s*\(/, name: 'document.write usage', severity: 'error' },
    ];

    lines.forEach((line, index) => {
      for (const { pattern, name, severity } of dangerousPatterns) {
        if (pattern.test(line)) {
          issues.push({
            type: 'xss-vulnerability',
            severity,
            message: `Potential XSS vulnerability: ${name}`,
            line: index + 1
          });
        }
      }
    });
  }

  checkSQLInjection(content, lines, issues) {
    // Check for SQL injection vulnerabilities
    const sqlPatterns = [
      /exec\s*\(\s*[`"'].*\$\{.*\}/,
      /query\s*\(\s*[`"'].*\$\{.*\}/,
      /execute\s*\(\s*[`"'].*\$\{.*\}/,
      /SELECT.*FROM.*WHERE.*\+/, // String concatenation in SQL
      /INSERT\s+INTO.*\+/, // String concatenation in INSERT
    ];

    lines.forEach((line, index) => {
      for (const pattern of sqlPatterns) {
        if (pattern.test(line)) {
          issues.push({
            type: 'sql-injection',
            severity: 'error',
            message: 'Potential SQL injection vulnerability: Unsanitized user input in SQL query',
            line: index + 1
          });
        }
      }
    });
  }

  checkHardcodedSecrets(content, lines, issues) {
    // Check for hardcoded secrets
    const secretPatterns = [
      { pattern: /password\s*[:=]\s*["'][^"']{4,}["']/i, name: 'hardcoded password' },
      { pattern: /api[_-]?key\s*[:=]\s*["'][^"']{8,}["']/i, name: 'hardcoded API key' },
      { pattern: /secret\s*[:=]\s*["'][^"']{8,}["']/i, name: 'hardcoded secret' },
      { pattern: /token\s*[:=]\s*["'][^"']{16,}["']/i, name: 'hardcoded token' },
      { pattern: /private[_-]?key\s*[:=]\s*["'][^"']{20,}["']/i, name: 'hardcoded private key' },
      { pattern: /aws_access_key_id\s*[:=]\s*["'][^"']{16,}["']/i, name: 'hardcoded AWS key' },
      { pattern: /aws_secret_access_key\s*[:=]\s*["'][^"']{20,}["']/i, name: 'hardcoded AWS secret' },
    ];

    lines.forEach((line, index) => {
      // Skip comment lines
      const trimmed = line.trim();
      if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) {
        return;
      }

      for (const { pattern, name } of secretPatterns) {
        if (pattern.test(line)) {
          issues.push({
            type: 'hardcoded-secret',
            severity: 'error',
            message: `Potential ${name} detected. Use environment variables or secure vaults.`,
            line: index + 1
          });
        }
      }
    });
  }

  checkInsecureRandomness(content, lines, issues) {
    // Check for insecure random number generation
    const insecurePatterns = [
      /Math\.random\s*\(\s*\)/,
    ];

    // Only flag Math.random() for security-sensitive contexts
    const securityContexts = /password|token|secret|key|crypt|encrypt|hash|auth/i;
    
    if (securityContexts.test(content)) {
      lines.forEach((line, index) => {
        for (const pattern of insecurePatterns) {
          if (pattern.test(line)) {
            issues.push({
              type: 'insecure-randomness',
              severity: 'warning',
              message: 'Math.random() should not be used for security purposes. Use crypto.randomBytes() or crypto.randomUUID()',
              line: index + 1
            });
          }
        }
      });
    }
  }

  checkPathTraversal(content, lines, issues) {
    // Check for path traversal vulnerabilities
    const pathPatterns = [
      /fs\.(readFile|writeFile|access|open)\s*\(\s*.*\+/, // String concatenation in path
      /res\.sendFile\s*\(\s*.*\+/, // Express sendFile with concatenation
      /path\.join\s*\(.*__dirname.*\+/, // path.join with user input
    ];

    lines.forEach((line, index) => {
      for (const pattern of pathPatterns) {
        if (pattern.test(line)) {
          issues.push({
            type: 'path-traversal',
            severity: 'warning',
            message: 'Potential path traversal vulnerability. Validate and sanitize user input in file paths.',
            line: index + 1
          });
        }
      }
    });
  }

  checkEvalUsage(content, lines, issues) {
    // Check for dangerous eval usage
    const evalPatterns = [
      { pattern: /[^a-zA-Z_]eval\s*\(/, name: 'eval()' },
      { pattern: /new\s+Function\s*\(/, name: 'new Function()' },
      { pattern: /setTimeout\s*\(\s*["']/, name: 'setTimeout with string' },
      { pattern: /setInterval\s*\(\s*["']/, name: 'setInterval with string' },
    ];

    lines.forEach((line, index) => {
      for (const { pattern, name } of evalPatterns) {
        if (pattern.test(line)) {
          issues.push({
            type: 'dangerous-eval',
            severity: 'error',
            message: `Dangerous ${name} usage can lead to code injection. Avoid using dynamic code execution.`,
            line: index + 1
          });
        }
      }
    });
  }

  checkUnsafeDeserialization(content, lines, issues) {
    // Check for unsafe deserialization
    const deserializationPatterns = [
      /JSON\.parse\s*\(\s*.*req\.(body|query|params)/,
      /eval\s*\(\s*.*JSON\.stringify/,
    ];

    lines.forEach((line, index) => {
      for (const pattern of deserializationPatterns) {
        if (pattern.test(line)) {
          issues.push({
            type: 'unsafe-deserialization',
            severity: 'warning',
            message: 'Potential unsafe deserialization. Validate input before parsing.',
            line: index + 1
          });
        }
      }
    });
  }
}

module.exports = { SecurityBugDetector };