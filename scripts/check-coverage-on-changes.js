#!/usr/bin/env node

/**
 * Custom Coverage Checker for Changed Code
 *
 * This script checks if the test coverage for changed lines meets a configurable threshold.
 * It parses lcov coverage reports and git diff output to calculate coverage on changed code only.
 *
 * Usage:
 *   node scripts/check-coverage-on-changes.js [options]
 *
 * Options:
 *   --threshold <number>  Minimum coverage percentage (default: 80)
 *   --base <branch>       Base branch for diff (default: HEAD)
 *   --lcov <path>         Path to lcov.info file (default: coverage/lcov.info)
 *   --verbose             Enable verbose output
 *
 * Exit codes:
 *   0 - Coverage meets threshold
 *   1 - Coverage below threshold or error
 */

import { readFileSync, existsSync } from 'fs';
import { execSync } from 'child_process';
import parseLcovModule from 'parse-lcov';
import parseDiff from 'parse-diff';
import { resolve } from 'path';

// Handle the weird module export from parse-lcov
const parseLcov = parseLcovModule.default || parseLcovModule;

// Parse command line arguments
function parseArgs() {
  const args = {
    threshold: 80,
    base: 'HEAD',
    lcov: 'coverage/lcov.info',
    verbose: false,
  };

  for (let i = 2; i < process.argv.length; i++) {
    const arg = process.argv[i];
    switch (arg) {
      case '--threshold':
        args.threshold = parseFloat(process.argv[++i]);
        break;
      case '--base':
        args.base = process.argv[++i];
        break;
      case '--lcov':
        args.lcov = process.argv[++i];
        break;
      case '--verbose':
        args.verbose = true;
        break;
      case '--help':
        console.log(`
Usage: node scripts/check-coverage-on-changes.js [options]

Options:
  --threshold <number>  Minimum coverage percentage (default: 80)
  --base <branch>       Base branch for diff (default: HEAD)
  --lcov <path>         Path to lcov.info file (default: coverage/lcov.info)
  --verbose             Enable verbose output
  --help                Show this help message
        `);
        process.exit(0);
    }
  }

  return args;
}

// Log helper for verbose mode
function log(message, verbose) {
  if (verbose) {
    console.log(message);
  }
}

// Get git diff output
function getGitDiff(base, verbose) {
  try {
    log(`\nFetching git diff against ${base}...`, verbose);
    const diff = execSync(`git diff ${base}`, { encoding: 'utf8' });

    if (!diff.trim()) {
      log('No changes detected.', verbose);
      return null;
    }

    return diff;
  } catch (error) {
    console.error(`Error getting git diff: ${error.message}`);
    throw error;
  }
}

// Parse lcov coverage data
function parseLcovFile(lcovPath, verbose) {
  const absolutePath = resolve(lcovPath);

  log(`\nReading lcov file: ${absolutePath}...`, verbose);

  if (!existsSync(absolutePath)) {
    throw new Error(`LCOV file not found: ${absolutePath}\n\nPlease run tests with coverage first: npm run test:coverage`);
  }

  try {
    const lcovData = readFileSync(absolutePath, 'utf8');
    const parsed = parseLcov(lcovData);

    log(`Parsed coverage for ${parsed.length} files`, verbose);

    return parsed;
  } catch (error) {
    throw new Error(`Error parsing LCOV file: ${error.message}`);
  }
}

// Build a coverage map for quick lookup
function buildCoverageMap(lcovData, verbose) {
  const coverageMap = new Map();

  for (const file of lcovData) {
    if (!file.file) continue;

    const linesCovered = new Set();

    // Parse line coverage data
    if (file.lines && file.lines.details) {
      for (const detail of file.lines.details) {
        if (detail.hit > 0) {
          linesCovered.add(detail.line);
        }
      }
    }

    coverageMap.set(file.file, linesCovered);
  }

  log(`Built coverage map for ${coverageMap.size} files`, verbose);

  return coverageMap;
}

// Extract changed lines from diff
function extractChangedLines(diff, verbose) {
  const parsed = parseDiff(diff);
  const changedFiles = new Map();

  for (const file of parsed) {
    // Skip deleted files
    if (file.deleted) {
      log(`Skipping deleted file: ${file.from}`, verbose);
      continue;
    }

    // Use 'to' for new/modified files
    const filePath = file.to;

    // Skip non-source files (tests, config, etc.)
    if (shouldSkipFile(filePath)) {
      log(`Skipping non-source file: ${filePath}`, verbose);
      continue;
    }

    const addedLines = new Set();

    for (const chunk of file.chunks) {
      let lineNumber = chunk.newStart;

      for (const change of chunk.changes) {
        if (change.type === 'add') {
          // Only count actual code lines, not just whitespace or comments
          if (isCodeLine(change.content)) {
            addedLines.add(lineNumber);
          }
        }

        if (change.type !== 'del') {
          lineNumber++;
        }
      }
    }

    if (addedLines.size > 0) {
      changedFiles.set(filePath, addedLines);
      log(`Found ${addedLines.size} changed lines in ${filePath}`, verbose);
    }
  }

  return changedFiles;
}

// Check if file should be skipped (tests, config, etc.)
function shouldSkipFile(filePath) {
  const skipPatterns = [
    /\.test\.[jt]sx?$/,
    /\.spec\.[jt]sx?$/,
    /\.config\.[jt]s$/,
    /\/tests?\//,
    /\/e2e\//,
    /\/__tests__\//,
    /\.md$/,
    /\.json$/,
    /\.html$/,
    /\.css$/,
    /\.sh$/,
    /\.py$/,
    /\.txt$/,
    /\.yml$/,
    /\.yaml$/,
    /\/learning\//,
    /\.husky\//,
    /\.claude\//,
    /\/scripts\//,
    /^scripts\//,
    /^e2e\//,
    /playwright-global-.*\.ts$/,
    /\.nycrc\.json$/,
    /\.gitignore$/,
  ];

  return skipPatterns.some(pattern => pattern.test(filePath));
}

// Check if a line contains actual code (not just whitespace/comments)
function isCodeLine(content) {
  // Remove leading diff markers (+, -, space) before trimming
  const cleanContent = content.replace(/^[+\- ]/, '');
  const trimmed = cleanContent.trim();

  // Empty lines (blank lines)
  if (!trimmed) return false;

  // Single-line comments
  if (trimmed.startsWith('//')) return false;
  if (trimmed.startsWith('/*') && trimmed.endsWith('*/')) return false;
  if (trimmed.startsWith('*')) return false;

  // Only braces or semicolons (structural, not logic)
  if (/^[{}\s;]+$/.test(trimmed)) return false;

  // HTML/template tags (opening and closing)
  if (/^<\/?[\w-]+(\s[^>]*)?>$/.test(trimmed)) return false;

  // TypeScript type annotations and prop/emit declarations
  // These are compile-time only and not executable
  if (isTypeAnnotationLine(trimmed)) return false;

  return true;
}

// Check if a line is a TypeScript type annotation (not executable)
function isTypeAnnotationLine(trimmed) {
  // Property type annotations like "index?: number" or "name: string"
  if (/^\w+\??:\s*[\w\[\]{}<>|&,\s:;]+$/.test(trimmed)) return true;

  // Emit event type declarations like "reorder: [payload: { ... }]"
  if (/^\w+:\s*\[.*\]$/.test(trimmed)) return true;

  return false;
}

// Normalize file path to match lcov format
function normalizePath(filePath) {
  // Remove leading 'a/' or 'b/' from git diff paths
  let normalized = filePath.replace(/^[ab]\//, '');

  // Try different path variations
  const variations = [
    normalized,
    `./${normalized}`,
    `/${normalized}`,
    normalized.replace(/^\//, ''),
  ];

  return variations;
}

// Calculate coverage for changed lines
function calculateChangedCoverage(changedFiles, coverageMap, verbose) {
  let totalChangedLines = 0;
  let coveredChangedLines = 0;
  const fileResults = [];

  for (const [filePath, changedLines] of changedFiles) {
    const pathVariations = normalizePath(filePath);
    let fileCoverage = null;
    let matchedPath = null;

    // Try to find coverage data for this file
    for (const [covPath, coverage] of coverageMap) {
      if (pathVariations.some(variant => covPath.includes(variant) || variant.includes(covPath))) {
        fileCoverage = coverage;
        matchedPath = covPath;
        break;
      }
    }

    if (!fileCoverage) {
      log(`\nWarning: No coverage data found for ${filePath}`, verbose);
      log(`  Available coverage files: ${Array.from(coverageMap.keys()).slice(0, 5).join(', ')}...`, verbose);

      // Count all changed lines as uncovered if no coverage data
      totalChangedLines += changedLines.size;
      fileResults.push({
        file: filePath,
        changedLines: changedLines.size,
        coveredLines: 0,
        coverage: 0,
        uncoveredLines: Array.from(changedLines).sort((a, b) => a - b),
      });
      continue;
    }

    const uncoveredLines = [];
    let fileCoveredLines = 0;

    for (const line of changedLines) {
      if (fileCoverage.has(line)) {
        fileCoveredLines++;
        coveredChangedLines++;
      } else {
        uncoveredLines.push(line);
      }
    }

    totalChangedLines += changedLines.size;

    const fileCoveragePercent = changedLines.size > 0
      ? (fileCoveredLines / changedLines.size) * 100
      : 100;

    fileResults.push({
      file: filePath,
      matchedPath,
      changedLines: changedLines.size,
      coveredLines: fileCoveredLines,
      coverage: fileCoveragePercent,
      uncoveredLines,
    });

    if (verbose) {
      log(`\n${filePath}:`, verbose);
      log(`  Changed lines: ${changedLines.size}`, verbose);
      log(`  Covered lines: ${fileCoveredLines}`, verbose);
      log(`  Coverage: ${fileCoveragePercent.toFixed(2)}%`, verbose);
      if (uncoveredLines.length > 0) {
        log(`  Uncovered lines: ${uncoveredLines.join(', ')}`, verbose);
      }
    }
  }

  const overallCoverage = totalChangedLines > 0
    ? (coveredChangedLines / totalChangedLines) * 100
    : 100;

  return {
    totalChangedLines,
    coveredChangedLines,
    overallCoverage,
    fileResults,
  };
}

// Format and display results
function displayResults(results, threshold) {
  console.log('\n' + '='.repeat(70));
  console.log('Coverage Report for Changed Code');
  console.log('='.repeat(70));

  console.log(`\nTotal changed lines: ${results.totalChangedLines}`);
  console.log(`Covered changed lines: ${results.coveredChangedLines}`);
  console.log(`Overall coverage: ${results.overallCoverage.toFixed(2)}%`);
  console.log(`Required threshold: ${threshold}%`);

  // Group files by coverage status
  const uncoveredFiles = results.fileResults.filter(f => f.coverage < 100);
  const coveredFiles = results.fileResults.filter(f => f.coverage === 100);

  if (uncoveredFiles.length > 0) {
    console.log('\nFiles with incomplete coverage:');
    console.log('-'.repeat(70));

    for (const file of uncoveredFiles) {
      console.log(`\n${file.file}`);
      console.log(`  Coverage: ${file.coverage.toFixed(2)}% (${file.coveredLines}/${file.changedLines} lines)`);

      if (file.uncoveredLines.length > 0) {
        const lines = file.uncoveredLines.sort((a, b) => a - b);
        console.log(`  Uncovered lines: ${lines.join(', ')}`);
      }
    }
  }

  if (coveredFiles.length > 0) {
    console.log('\nFiles with complete coverage:');
    console.log('-'.repeat(70));
    for (const file of coveredFiles) {
      console.log(`  ✓ ${file.file} (${file.changedLines} lines)`);
    }
  }

  console.log('\n' + '='.repeat(70));

  if (results.overallCoverage >= threshold) {
    console.log(`✓ Coverage check PASSED (${results.overallCoverage.toFixed(2)}% >= ${threshold}%)`);
    console.log('='.repeat(70) + '\n');
    return true;
  } else {
    console.log(`✗ Coverage check FAILED (${results.overallCoverage.toFixed(2)}% < ${threshold}%)`);
    console.log('='.repeat(70) + '\n');
    console.error(`\nError: Coverage on changed code is below the threshold.`);
    console.error(`Please add tests for the uncovered lines listed above.\n`);
    return false;
  }
}

// Main execution
async function main() {
  try {
    const args = parseArgs();

    console.log('Checking test coverage on changed code...');
    if (args.verbose) {
      console.log(`Configuration:`, args);
    }

    // Get git diff
    const diff = getGitDiff(args.base, args.verbose);

    // If no changes, exit successfully
    if (!diff) {
      console.log('\n✓ No changes detected. Coverage check passed.\n');
      process.exit(0);
    }

    // Parse lcov coverage data
    const lcovData = parseLcovFile(args.lcov, args.verbose);
    const coverageMap = buildCoverageMap(lcovData, args.verbose);

    // Extract changed lines from diff
    const changedFiles = extractChangedLines(diff, args.verbose);

    // If no relevant changes (only test files, etc.), exit successfully
    if (changedFiles.size === 0) {
      console.log('\n✓ No source code changes detected (only tests/config). Coverage check passed.\n');
      process.exit(0);
    }

    // Calculate coverage for changed lines
    const results = calculateChangedCoverage(changedFiles, coverageMap, args.verbose);

    // Display results and exit with appropriate code
    const passed = displayResults(results, args.threshold);
    process.exit(passed ? 0 : 1);

  } catch (error) {
    console.error('\n✗ Error during coverage check:');
    console.error(error.message);

    if (error.stack && process.argv.includes('--verbose')) {
      console.error('\nStack trace:');
      console.error(error.stack);
    }

    process.exit(1);
  }
}

main();
