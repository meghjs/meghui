// Copies the kit CSS and logos into dist (tsc only emits JS and types).
import { cpSync } from "node:fs";
cpSync("src/styles", "dist/styles", { recursive: true });
cpSync("src/assets", "dist/assets", { recursive: true });
console.log("copied styles → dist/styles, logos → dist/assets");
