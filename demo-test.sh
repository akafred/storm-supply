#!/bin/bash
# Demonstration of @atakama/cover-diff solution

set -e

echo "=== Diff Coverage Solution Demo ==="
echo ""

echo "1. Running tests with coverage..."
npm run test:unit:coverage > /dev/null 2>&1
echo "   ✓ Coverage generated"
echo ""

echo "2. Checking coverage on changes vs main branch..."
git diff main | npx cover-diff > /tmp/diff-output.txt 2>&1
EXIT_CODE=$?

if [ $EXIT_CODE -eq 0 ]; then
    echo "   ✓ All changes are covered (exit code: 0)"
else
    echo "   ✗ Some changes lack coverage (exit code: 1)"
    grep "cover-diff:" /tmp/diff-output.txt | head -5
fi
echo ""

echo "3. Summary of changed files with coverage:"
git diff main --name-only | grep "src/.*\.ts$" | grep -v ".spec.ts" | head -5
echo ""

echo "4. Coverage thresholds:"
cat package.json | grep -A4 "@atakama/cover-diff"
echo ""

echo "=== Demo Complete ==="
echo ""
echo "See REPORT.md for full evaluation"
echo "See SETUP-GUIDE.md for usage instructions"
