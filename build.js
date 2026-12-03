const esbuild = require("esbuild");

esbuild.build({
    entryPoints: ["index.js"],
    bundle: true,
    format: "iife",         // self-executing for browser
    globalName: "DomToSvgBundle",
    platform: "browser",
    target: ["es2017"],
    outfile: "bundle.js",
    minify: true,
}).catch(() => process.exit(1));
