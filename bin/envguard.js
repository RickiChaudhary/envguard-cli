#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { parseEnv, validateEnv, generateExample } from '../src/parser.js';

const args = process.argv.slice(2);
const command = args[0] || 'check';

function readFileSafe(filePath) {
  if (!fs.existsSync(filePath)) {
    console.error(`Error: File not found -> ${filePath}`);
    process.exit(1);
  }
  return fs.readFileSync(filePath, 'utf8');
}

if (command === 'help' || command === '--help' || command === '-h') {
  console.log(`
envguard - Lightweight zero-dependency .env validator

Usage:
  envguard check [envPath] [examplePath]   Validate .env against .env.example (default)
  envguard init [envPath] [outputPath]     Generate a sanitized .env.example from .env
`);
  process.exit(0);
}

if (command === 'init') {
  const envPath = path.resolve(args[1] || '.env');
  const outPath = path.resolve(args[2] || '.env.example');
  const envMap = parseEnv(readFileSafe(envPath));
  fs.writeFileSync(outPath, generateExample(envMap), 'utf8');
  console.log(`Generated ${path.basename(outPath)} with ${envMap.size} keys.`);
  process.exit(0);
}

if (command === 'check') {
  const envPath = path.resolve(args[1] || '.env');
  const examplePath = path.resolve(args[2] || '.env.example');
  const envMap = parseEnv(readFileSafe(envPath));
  const exampleMap = parseEnv(readFileSafe(examplePath));
  const result = validateEnv(envMap, exampleMap);

  if (result.missing.length > 0) console.error(`Missing keys: ${result.missing.join(', ')}`);
  if (result.empty.length > 0) console.error(`Empty values: ${result.empty.join(', ')}`);
  if (result.extra.length > 0) console.warn(`Undocumented keys: ${result.extra.join(', ')}`);
  if (!result.valid) process.exit(1);

  console.log('All required environment variables are present and non-empty.');
  process.exit(0);
}

console.error(`Unknown command: ${command}. Run "envguard --help" for usage.`);
process.exit(1);
