const fs = require('fs');
const path = require('path');
const Module = require('module');
const ts = require('typescript');
const resolve = Module._resolveFilename;
Module._resolveFilename = function(request, ...args) {
  return resolve.call(this, request.startsWith('@/') ? path.join(process.cwd(), 'src', request.slice(2)) : request, ...args);
};
require.extensions['.ts'] = (module, filename) => {
  const source = fs.readFileSync(filename, 'utf8').replace(/^\uFEFF/, '');
  module._compile(ts.transpileModule(source, {compilerOptions:{module:ts.ModuleKind.CommonJS, esModuleInterop:true}}).outputText, filename);
};
require.extensions['.json'] = (module, filename) => {
  module.exports = JSON.parse(fs.readFileSync(filename, 'utf8').replace(/^\uFEFF/, ''));
};
