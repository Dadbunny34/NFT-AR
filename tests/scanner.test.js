/**
 * Scanner Tests
 * Unit tests for the repository scanner
 */

const fs = require('fs');
const path = require('path');
const { RepositoryScanner } = require('../src/scanner');

// Test utilities
const testDir = path.join(__dirname, 'test-repo');

function setupTestRepo() {
  // Clean up if exists
  if (fs.existsSync(testDir)) {
    fs.rmSync(testDir, { recursive: true });
  }
  
  fs.mkdirSync(testDir, { recursive: true });
  
  // Create a file with syntax errors
  fs.writeFileSync(path.join(testDir, 'syntax-errors.js'), `
function test() {
  const x = "unclosed string
  const y = {
    a: 1
  // Missing closing brace
}
`);

  // Create a file with import mismatches
  fs.writeFileSync(path.join(testDir, 'import-mismatches.js'), `
import { unusedFunc } from './module';
import { something } from './module';

function main() {
  console.log("test");
}
`);

  // Create a file with security issues
  fs.writeFileSync(path.join(testDir, 'security-issues.js'), `
function login() {
  const password = "hardcoded123";
  eval(userInput);
  document.write(userContent);
}
`);

  // Create a file with logic bugs
  fs.writeFileSync(path.join(testDir, 'logic-bugs.js'), `
function compare(a, b) {
  if (a == b) {
    return true;
  }
}

function loop() {
  while (true) {
    console.log("infinite");
  }
}
`);

  // Create a file with style issues
  fs.writeFileSync(path.join(testDir, 'style-issues.js'), `
function very_long_function_name_that_exceeds_the_line_length_limit_and_should_be_flagged_by_the_scanner() {
  const snake_case_var = 1;
  return snake_case_var;
}
`);

  // Create a module file for import testing
  fs.writeFileSync(path.join(testDir, 'module.js'), `
export function unusedFunc() {
  return "not used";
}

export function something() {
  return "something";
}
`);
}

function cleanupTestRepo() {
  if (fs.existsSync(testDir)) {
    fs.rmSync(testDir, { recursive: true });
  }
}

// Tests
async function runTests() {
  console.log('🧪 Running Scanner Tests...\n');
  
  let passed = 0;
  let failed = 0;
  
  // Setup
  setupTestRepo();
  
  try {
    // Test 1: Scanner initialization
    console.log('Test 1: Scanner initialization');
    try {
      const scanner = new RepositoryScanner();
      if (scanner && scanner.detectors && scanner.detectors.length > 0) {
        console.log('  ✅ PASS: Scanner initialized with detectors');
        passed++;
      } else {
        console.log('  ❌ FAIL: Scanner not properly initialized');
        failed++;
      }
    } catch (err) {
      console.log('  ❌ FAIL:', err.message);
      failed++;
    }
    
    // Test 2: Scan test repository
    console.log('\nTest 2: Scan test repository');
    try {
      const scanner = new RepositoryScanner();
      const report = await scanner.scan(testDir);
      
      if (report && report.summary && report.issues) {
        console.log('  ✅ PASS: Scan completed');
        console.log('     Issues found:', report.summary.total);
        passed++;
      } else {
        console.log('  ❌ FAIL: Invalid report structure');
        failed++;
      }
    } catch (err) {
      console.log('  ❌ FAIL:', err.message);
      failed++;
    }
    
    // Test 3: Detect syntax errors
    console.log('\nTest 3: Detect syntax errors');
    try {
      const scanner = new RepositoryScanner();
      const report = await scanner.scan(testDir);
      const syntaxIssues = report.issues.filter(i => i.type.includes('string') || i.type.includes('bracket'));
      
      if (syntaxIssues.length > 0) {
        console.log('  ✅ PASS: Found syntax issues:', syntaxIssues.length);
        passed++;
      } else {
        console.log('  ❌ FAIL: No syntax issues detected');
        failed++;
      }
    } catch (err) {
      console.log('  ❌ FAIL:', err.message);
      failed++;
    }
    
    // Test 4: Detect security issues
    console.log('\nTest 4: Detect security issues');
    try {
      const scanner = new RepositoryScanner();
      const report = await scanner.scan(testDir);
      const securityIssues = report.issues.filter(i => 
        i.type.includes('hardcoded') || i.type.includes('eval') || i.type.includes('xss')
      );
      
      if (securityIssues.length > 0) {
        console.log('  ✅ PASS: Found security issues:', securityIssues.length);
        passed++;
      } else {
        console.log('  ❌ FAIL: No security issues detected');
        failed++;
      }
    } catch (err) {
      console.log('  ❌ FAIL:', err.message);
      failed++;
    }
    
    // Test 5: Detect logic bugs
    console.log('\nTest 5: Detect logic bugs');
    try {
      const scanner = new RepositoryScanner();
      const report = await scanner.scan(testDir);
      const logicIssues = report.issues.filter(i => 
        i.type.includes('equality') || i.type.includes('loop')
      );
      
      if (logicIssues.length > 0) {
        console.log('  ✅ PASS: Found logic issues:', logicIssues.length);
        passed++;
      } else {
        console.log('  ❌ FAIL: No logic issues detected');
        failed++;
      }
    } catch (err) {
      console.log('  ❌ FAIL:', err.message);
      failed++;
    }
    
    // Test 6: Report structure
    console.log('\nTest 6: Report structure validation');
    try {
      const scanner = new RepositoryScanner();
      const report = await scanner.scan(testDir);
      
      const hasValidSummary = report.summary && 
        typeof report.summary.total === 'number' &&
        typeof report.summary.errors === 'number' &&
        typeof report.summary.warnings === 'number';
      
      const hasValidByType = report.byType && typeof report.byType === 'object';
      const hasValidIssues = Array.isArray(report.issues);
      
      if (hasValidSummary && hasValidByType && hasValidIssues) {
        console.log('  ✅ PASS: Report structure is valid');
        passed++;
      } else {
        console.log('  ❌ FAIL: Report structure is invalid');
        failed++;
      }
    } catch (err) {
      console.log('  ❌ FAIL:', err.message);
      failed++;
    }
    
    // Test 7: Severity filtering
    console.log('\nTest 7: Severity filtering');
    try {
      const scanner = new RepositoryScanner({ severity: ['error'] });
      const report = await scanner.scan(testDir);
      
      const hasOnlyErrors = report.issues.every(i => i.severity === 'error');
      
      if (hasOnlyErrors) {
        console.log('  ✅ PASS: Severity filtering works');
        passed++;
      } else {
        console.log('  ❌ FAIL: Severity filtering not working');
        failed++;
      }
    } catch (err) {
      console.log('  ❌ FAIL:', err.message);
      failed++;
    }
    
  } finally {
    cleanupTestRepo();
  }
  
  // Print summary
  console.log('\n' + '='.repeat(50));
  console.log('Test Results:');
  console.log(`  ✅ Passed: ${passed}`);
  console.log(`  ❌ Failed: ${failed}`);
  console.log(`  📊 Total: ${passed + failed}`);
  
  if (failed === 0) {
    console.log('\n🎉 All tests passed!');
    process.exit(0);
  } else {
    console.log('\n⚠️ Some tests failed');
    process.exit(1);
  }
}

runTests();