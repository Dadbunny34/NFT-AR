# Repository Scanner

A comprehensive code scanning tool that detects errors, bugs, mismatches, and security vulnerabilities in your codebase.

## Features

- **Syntax Error Detection**: Identifies common syntax issues like unbalanced brackets, unclosed strings, missing semicolons
- **Import/Export Mismatch Detection**: Finds unused imports, missing exports, and circular dependencies
- **Security Bug Detection**: Detects XSS vulnerabilities, SQL injection risks, hardcoded secrets, insecure eval usage
- **Logic Bug Detection**: Identifies loose equality, unreachable code, potential infinite loops, variable shadowing
- **Style Mismatch Detection**: Reports line length violations, inconsistent indentation, naming convention issues

## Installation

```bash
npm install
```

## Usage

### Command Line

```bash
# Scan current directory
node bin/scanner.js

# Scan specific directory
node bin/scanner.js ./src

# Output as JSON
node bin/scanner.js --format json

# Show only errors
node bin/scanner.js --severity error

# Output as HTML report
node bin/scanner.js --format html > report.html
```

### Programmatic API

```javascript
const { RepositoryScanner } = require('./src/scanner');

async function scan() {
  const scanner = new RepositoryScanner();
  const report = await scanner.scan('./src');
  
  console.log('Issues found:', report.summary.total);
  console.log('Errors:', report.summary.errors);
  console.log('Warnings:', report.summary.warnings);
}

scan();
```

## Detectors

- `SyntaxErrorDetector` - Syntax errors and code structure issues
- `ImportMismatchDetector` - Import/export mismatches
- `SecurityBugDetector` - Security vulnerabilities
- `LogicBugDetector` - Logic errors and code flow issues
- `StyleMismatchDetector` - Style and formatting inconsistencies

## Test

```bash
node tests/scanner.test.js
```

## License

MIT