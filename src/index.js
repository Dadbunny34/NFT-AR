/**
 * Repository Scanner Module
 * Main entry point for the scanner library
 */

const { RepositoryScanner } = require('./scanner');
const { SyntaxErrorDetector } = require('./detectors/syntax-error-detector');
const { ImportMismatchDetector } = require('./detectors/import-mismatch-detector');
const { SecurityBugDetector } = require('./detectors/security-bug-detector');
const { LogicBugDetector } = require('./detectors/logic-bug-detector');
const { StyleMismatchDetector } = require('./detectors/style-mismatch-detector');

module.exports = {
  RepositoryScanner,
  detectors: {
    SyntaxErrorDetector,
    ImportMismatchDetector,
    SecurityBugDetector,
    LogicBugDetector,
    StyleMismatchDetector
  }
};