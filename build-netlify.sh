#!/bin/bash
# Clean dist directory
rm -rf dist

# Build the project
npm run build

# Move contents from dist/public to dist root
if [ -d "dist/public" ]; then
  echo "📦 Moving files from dist/public to dist root..."
  # Move all files from public to root, including hidden files
  mv dist/public/* dist/ 2>/dev/null || true
  mv dist/public/.* dist/ 2>/dev/null || true
  # Remove empty public directory
  rmdir dist/public 2>/dev/null || true
fi

# Copy _redirects file to dist root (overwrite if exists)
cp public/_redirects dist/

# Verify final structure
echo "✅ Netlify build completed. Final dist structure:"
ls -la dist/
echo ""
echo "🔍 Checking for required files:"
[ -f "dist/index.html" ] && echo "✅ index.html found" || echo "❌ index.html missing"
[ -f "dist/_redirects" ] && echo "✅ _redirects found" || echo "❌ _redirects missing"
[ -d "dist/assets" ] && echo "✅ assets folder found" || echo "❌ assets folder missing"