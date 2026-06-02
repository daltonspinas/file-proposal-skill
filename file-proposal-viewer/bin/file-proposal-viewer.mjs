#!/usr/bin/env node
import { readFile, writeFile, mkdir, copyFile, access } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { renderProposalViewer } from "../src/render-proposal-viewer.mjs";
import { validateManifest } from "../src/validate-manifest.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const packageRoot = resolve(__dirname, "..");
const args = process.argv.slice(2);
const command = args[0];

try {
  if (command === "init") await initCommand(args.slice(1));
  else if (command === "validate") await validateCommand(args.slice(1));
  else if (command === "render") await renderCommand(args.slice(1));
  else printHelp(command ? 1 : 0);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

async function initCommand(commandArgs) {
  const out = valueAfter(commandArgs, "--out") || "proposal.manifest.json";
  const target = resolve(process.cwd(), out);
  await ensureMissing(target);
  await mkdir(dirname(target), { recursive: true });
  await copyFile(resolve(packageRoot, "examples", "basic.manifest.json"), target);
  console.log(`Created ${out}`);
  console.log(`Render it with: file-proposal-viewer render ${out}`);
}

async function validateCommand(commandArgs) {
  const manifestPath = commandArgs[0];
  if (!manifestPath) throw new Error("Usage: file-proposal-viewer validate <manifest.json>");
  const manifest = await readManifest(manifestPath);
  const result = validateManifest(manifest);
  if (!result.valid) {
    console.error(`Invalid manifest: ${manifestPath}`);
    for (const error of result.errors) console.error(`- ${error}`);
    process.exitCode = 1;
    return;
  }
  console.log(`Valid manifest: ${manifestPath}`);
}

async function renderCommand(commandArgs) {
  const manifestPath = commandArgs[0];
  if (!manifestPath) throw new Error("Usage: file-proposal-viewer render <manifest.json> [--out proposal.viewer.html]");
  const manifest = await readManifest(manifestPath);
  const html = renderProposalViewer(manifest);
  const out = valueAfter(commandArgs, "--out") || defaultViewerPath(manifestPath);
  const target = resolve(process.cwd(), out);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, html, "utf8");
  console.log(`Rendered ${out}`);
}

async function readManifest(path) {
  const raw = await readFile(resolve(process.cwd(), path), "utf8");
  try {
    return JSON.parse(raw);
  } catch (error) {
    throw new Error(`Invalid JSON in ${path}: ${error.message}`);
  }
}

async function ensureMissing(path) {
  try {
    await access(path);
    throw new Error(`Refusing to overwrite existing file: ${path}`);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

function valueAfter(commandArgs, flag) {
  const index = commandArgs.indexOf(flag);
  if (index === -1) return "";
  const value = commandArgs[index + 1];
  if (!value || value.startsWith("--")) throw new Error(`${flag} requires a value.`);
  return value;
}

function defaultViewerPath(manifestPath) {
  return manifestPath.replace(/\.manifest\.json$/i, ".viewer.html").replace(/\.json$/i, ".viewer.html");
}

function printHelp(exitCode) {
  console.log(`file-proposal-viewer

Commands:
  file-proposal-viewer init [--out proposal.manifest.json]
  file-proposal-viewer validate <manifest.json>
  file-proposal-viewer render <manifest.json> [--out proposal.viewer.html]
`);
  process.exitCode = exitCode;
}
