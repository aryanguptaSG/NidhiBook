import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');

const targetsToRemove = [
    // Build and release directories
    'dist',
    'dist-electron',
    'release',

    // Web portal reproducible directories
    'web-portal/dist',
    'web-portal/public/installers',

    // Dependencies (Uncomment to remove node_modules as well)
    // 'node_modules',
    // 'web-portal/node_modules',

    // Prisma generated client (Uncomment if you want to wipe it)
    // 'generated',

    // Temporary test files
    'test-theme.js',
    'test-theme.cjs',
    'light_mode_screenshot.png',
    'test-screenshot.png',
    'promt.txt',

    // TypeScript build info
    '.tsc-out',
    'tsconfig.node.tsbuildinfo',

    // Logs (if any)
    'npm-debug.log',
    'yarn-error.log',
];

console.log('🧹 Starting project cleanup...');

let removedCount = 0;

for (const target of targetsToRemove) {
    const fullPath = path.join(rootDir, target);
    if (fs.existsSync(fullPath)) {
        try {
            const stats = fs.statSync(fullPath);
            if (stats.isDirectory()) {
                console.log(`🗑️  Removing directory: ${target}`);
                fs.rmSync(fullPath, { recursive: true, force: true });
            } else {
                console.log(`🗑️  Removing file: ${target}`);
                fs.rmSync(fullPath, { force: true });
            }
            removedCount++;
        } catch (err) {
            console.error(`❌ Failed to remove ${target}:`, err.message);
        }
    }
}

if (removedCount === 0) {
    console.log('✨ Project is already clean!');
} else {
    console.log(`✅ Cleanup complete. Removed ${removedCount} items.`);
    console.log('🚀 The project is clean and production ready.');
}
