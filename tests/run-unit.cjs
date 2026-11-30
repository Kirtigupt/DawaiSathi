const Module = require("node:module");
const path = require("node:path");
const fs = require("node:fs");

const distRoot = path.resolve(__dirname, ".dist");
const projRoot = path.resolve(__dirname, "..");
const origResolve = Module._resolveFilename;

Module._resolveFilename = function (request, parent, isMain, options) {
  if (request.startsWith("@/")) {
    const sub = request.slice(2);
    const distMapped = path.join(distRoot, sub);
    if (fs.existsSync(distMapped) || fs.existsSync(distMapped + ".js")) {
      return origResolve.call(this, distMapped, parent, isMain, options);
    }
    const srcMapped = path.join(projRoot, sub);
    return origResolve.call(this, srcMapped, parent, isMain, options);
  }
  return origResolve.call(this, request, parent, isMain, options);
};

require("./.dist/tests/verify-unit.js");
