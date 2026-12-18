#!/usr/bin/env node
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, extname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { defaultThemeList, generateThemeCss } from '../dist/generator.es.mjs';

const HELP = `Usage: qst-ui-theme --out <file> [options]

Options:
  --config <file>       JSON, JS, MJS, or CJS theme config
  --out <file>          Output CSS file (required)
  --namespace <value>   CSS variable namespace, default --el
  --css-layer <value>   CSS layer name, or "false" to disable layers
  --no-css-reset        Exclude normalize/reset styles
  --ui-libs <list>      Comma-separated UI libraries, e.g. element-plus
  -h, --help            Show help
`;

export const parseArgs = (argv) => {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      args.help = true;
      continue;
    }
    if (arg === '--no-css-reset') {
      args.cssReset = false;
      continue;
    }
    if (!arg.startsWith('--')) {
      throw new Error(`Unexpected argument: ${arg}`);
    }
    const value = argv[i + 1];
    const nextIsOption = [
      '--config',
      '--out',
      '--namespace',
      '--css-layer',
      '--ui-libs',
      '--no-css-reset',
      '--help',
      '-h',
    ].includes(value);
    if (value === undefined || nextIsOption) {
      throw new Error(`Missing value for ${arg}`);
    }
    i += 1;
    if (arg === '--config') args.config = value;
    else if (arg === '--out') args.out = value;
    else if (arg === '--namespace') args.namespace = value;
    else if (arg === '--css-layer') args.cssLayer = value === 'false' ? false : value;
    else if (arg === '--ui-libs') {
      args.uiLibs = value
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }
  return args;
};

const loadConfig = async (configPath) => {
  const absolutePath = resolve(process.cwd(), configPath);
  const extension = extname(absolutePath).toLowerCase();
  if (extension === '.json') {
    return JSON.parse(await readFile(absolutePath, 'utf8'));
  }
  if (['.js', '.mjs', '.cjs'].includes(extension)) {
    const module = await import(pathToFileURL(absolutePath).href);
    return module.default ?? module;
  }
  throw new Error(`Unsupported config extension: ${extension || '(none)'}. Use JSON, JS, MJS, or CJS.`);
};

const normalizeConfig = (raw) => {
  const value = raw && typeof raw === 'object' && 'default' in raw ? raw.default : raw;
  if (!value) return {};
  if (Array.isArray(value)) return { themeList: value };
  if (typeof value === 'object' && Array.isArray(value.themeList)) return value;
  if (typeof value === 'object' && value.config) return { themeList: [value] };
  if (typeof value === 'object') return value;
  throw new Error('Theme config must be a ThemeOption, an array of themes, or a single theme.');
};

export const runCli = async (argv = process.argv.slice(2)) => {
  const args = parseArgs(argv);
  if (args.help) {
    console.log(HELP);
    return null;
  }
  if (!args.out) {
    throw new Error('Missing required --out <file>. Use --help for usage.');
  }

  const rawConfig = args.config ? await loadConfig(args.config) : {};
  const option = {
    ...normalizeConfig(rawConfig),
    ...(args.namespace !== undefined ? { namespace: args.namespace } : {}),
    ...(args.cssLayer !== undefined ? { cssLayer: args.cssLayer } : {}),
    ...(args.cssReset !== undefined ? { cssReset: args.cssReset } : {}),
    ...(args.uiLibs !== undefined ? { uiLibs: args.uiLibs } : {}),
  };
  option.themeList = option.themeList ?? defaultThemeList;

  const css = generateThemeCss(option).css;
  const outPath = resolve(process.cwd(), args.out);
  await mkdir(dirname(outPath), { recursive: true });
  await writeFile(outPath, css, 'utf8');
  console.log(`Generated ${outPath} (${Buffer.byteLength(css)} bytes)`);
  return { path: outPath, bytes: Buffer.byteLength(css) };
};

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  runCli().catch((error) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}
