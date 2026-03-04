import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import electron from 'vite-plugin-electron';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
    plugins: [
        react(),
        electron([
            {
                entry: path.resolve(__dirname, 'main/index.ts'),
                vite: {
                    build: {
                        outDir: path.resolve(__dirname, 'dist-electron/main'),
                        rollupOptions: {
                            external: ['better-sqlite3', 'express', 'cors', 'argon2', 'firebase-admin'],
                        },
                    },
                },
            },
            {
                entry: path.resolve(__dirname, 'main/preload.ts'),
                onstart(options) {
                    options.reload();
                },
                vite: {
                    build: {
                        minify: false,
                        outDir: path.resolve(__dirname, 'dist-electron/main'),
                        rollupOptions: {
                            output: {
                                format: 'cjs',
                                entryFileNames: '[name].js',
                            },
                        },
                    },
                },
            },
        ]),
    ],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './renderer/src'),
        },
    },
    build: {
        outDir: 'dist',
    },
    server: {
        port: 5173,
        strictPort: true,
    },
    root: 'renderer',
});
