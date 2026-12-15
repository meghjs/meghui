// Copies the kit CSS into dist (tsc only emits JS and types).
import { cpSync } from "node:fs";
cpSync("src/styles", "dist/styles", { recursive: true });
console.log("copied styles → dist/styles");
