/* eslint-disable @typescript-eslint/no-require-imports */
const path = require('path');
const terser = require('@rollup/plugin-terser');
const typescript = require('@rollup/plugin-typescript');
const css = require('rollup-plugin-import-css');
const pkg = require('./package.json');

const banner = `/**
 * ${pkg.name} v${pkg.version}
 * Copyright ${new Date().getFullYear()} Mutueye. Licensed under MIT
 */
`;

const resolve = (_path) => path.resolve(__dirname, _path);
const distDir = resolve('dist');

const output = [
  {
    dir: distDir,
    format: 'cjs',
    entryFileNames: '[name].common.js',
    chunkFileNames: 'chunks/[name]-[hash].common.js',
    banner,
    sourcemap: true,
    globals: {
      color2k: 'color2k',
    },
  },
  {
    dir: distDir,
    format: 'es',
    entryFileNames: '[name].es.mjs',
    chunkFileNames: 'chunks/[name]-[hash].es.mjs',
    banner,
    sourcemap: true,
    globals: {
      color2k: 'color2k',
    },
  },
  {
    dir: distDir,
    format: 'cjs',
    entryFileNames: '[name].common.min.js',
    chunkFileNames: 'chunks/[name]-[hash].common.min.js',
    banner,
    sourcemap: true,
    globals: {
      color2k: 'color2k',
    },
    plugins: [terser()],
  },
  {
    dir: distDir,
    format: 'es',
    entryFileNames: '[name].es.min.mjs',
    chunkFileNames: 'chunks/[name]-[hash].es.min.mjs',
    banner,
    sourcemap: true,
    globals: {
      color2k: 'color2k',
    },
    plugins: [terser()],
  },
];

module.exports = {
  external: ['color2k', 'unocss/preset-wind3'],
  input: {
    index: resolve('src/index.ts'),
    unocss: resolve('src/unocss.ts'),
    generator: resolve('src/generator.ts'),
    vite: resolve('src/vite.ts'),
  },
  output,
  plugins: [typescript({ tsconfig: './tsconfig.json' }), css({ minify: true })],
};
