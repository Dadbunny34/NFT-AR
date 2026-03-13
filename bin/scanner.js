#!/usr/bin/env node

/**
 * Repository Scanner CLI
 * Command-line interface for scanning repositories
 */

const { RepositoryScanner } = require('../src/scanner');
const path = require('path');

// Parse command line arguments
const args = process.argv.slice(2);
const options = {
  format: 'console',
  severity: ['error', 'warning', 'info']
};

let targetPath = '.';

// Simple argument parsing
for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  
  if (arg === '--help' || arg === '-h') {
    console.log(`
Usage: repo-scanner [options] [path]

Options:
  --format, -f    Output format: console, json, html (default: console)
  --severity, -s  Severity levels to show: error, warning, info (default: all)
  --help, -h      Show this help message

Examples:
  repo-scanner                      # Scan current directory
  repo-scanner ./src                # Scan specific directory
  repo-scanner --format json        # Output as JSON
  repo-scanner --severity error     # Show only errors
    `);
    process.exit(0);
  } else if (arg === '--format' || arg === '-f') {
    options.format = args[++i];
  } else if (arg === '--severity' || arg === '-s') {
    const severity = args[++i];
    options.severity = severity.split(',');
  } else if (!arg.startsWith('-')) {
    targetPath = arg;
  }
}

async function main() {
  console.log(`\n🔍 Scanning repository: ${path.resolve(targetPath)}\n`);
  
  const scanner = new RepositoryScanner(options);
  const report = await scanner.scan(targetPath);
  
  // Output based on format
  switch (options.format) {
    case 'json':
      console.log(JSON.stringify(report, null, 2));
      break;
    case 'html':
      console.log(generateHtmlReport(report));
      break;
    default:
      printConsoleReport(report);
  }
  
  // Exit with error code if errors found
  process.exit(report.summary.errors > 0 ? 1 : 0);
}

function printConsoleReport(report) {
  const { summary, byType, issues } = report;
  
  // Print summary
  console.log('📊 Summary:');
  console.log(`   Total issues: ${summary.total}`);
  console.log(`   Errors: ${summary.errors} ❌`);
  console.log(`   Warnings: ${summary.warnings} ⚠️`);
  console.log(`   Info: ${summary.info} ℹ️`);
  console.log('');
  
  // Print breakdown by type
  if (Object.keys(byType).length > 0) {
    console.log('📋 Issues by Type:');
    for (const [type, count] of Object.entries(byType).sort((a, b) => b[1] - a[1])) {
      console.log(`   ${type}: ${count}`);
    }
    console.log('');
  }
  
  // Print detailed issues
  if (issues.length > 0) {
    console.log('🔎 Detailed Issues:\n');
    
    issues.forEach((issue, index) => {
      const severityIcon = issue.severity === 'error' ? '❌' : 
                          issue.severity === 'warning' ? '⚠️' : 'ℹ️';
      
      console.log(`${index + 1}. ${severityIcon} [${issue.severity.toUpperCase()}] ${issue.type}`);
      console.log(`   File: ${issue.file}:${issue.line}:${issue.column}`);
      console.log(`   Message: ${issue.message}`);
      console.log('');
    });
  } else {
    console.log('✅ No issues found!\n');
  }
}

function generateHtmlReport(report) {
  const { summary, issues } = report;
  
  const rows = issues.map(issue => `
    <tr class="${issue.severity}">
      <td>${issue.severity}</td>
      <td>${issue.type}</td>
      <td>${issue.file}:${issue.line}</td>
      <td>${escapeHtml(issue.message)}</td>
    </tr>
  `).join('');
  
  return `<!DOCTYPE html>
<html>
<head>
  <title>Repository Scan Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; }
    .summary { background: #f0f0f0; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
    th { background: #333; color: white; }
    .error { background: #ffebee; }
    .warning { background: #fff3e0; }
    .info { background: #e3f2fd; }
  </style>
</head>
<body>
  <h1>📊 Repository Scan Report</h1>
  <div class="summary">
    <h2>Summary</h2>
    <p>Total: ${summary.total} | Errors: ${summary.errors} | Warnings: ${summary.warnings} | Info: ${summary.info}</p>
  </div>
  <table>
    <thead>
      <tr>
        <th>Severity</th>
        <th>Type</th>
        <th>Location</th>
        <th>Message</th>
      </tr>
    </thead>
    <tbody>
      ${rows || '<tr><td colspan="4">No issues found</td></tr>'}
    </tbody>
  </table>
</body>
</html>`;
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

main().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});