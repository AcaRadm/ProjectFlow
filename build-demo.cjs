const fs = require('fs')
const script = require('esbuild').buildSync({
  stdin: {
    contents:
      "import{createRoot}from'react-dom/client';import Demo from './src/app/(flow)/portal/demo/page';createRoot(document.getElementById('app')).render(<Demo/>)",
    resolveDir: process.cwd(),
    loader: 'tsx',
  },
  bundle: true,
  jsx: 'automatic',
  minify: true,
  write: false,
  define: { 'process.env.NODE_ENV': '"production"' },
}).outputFiles[0].text
fs.writeFileSync(
  'ProjectFlow.html',
  '<!doctype html><html lang="en"><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><title>ProjectFlow Demo</title><meta name="robots" content="noindex"><style>@font-face{font-family:Geist;src:url(data:font/woff2;base64,' +
    fs
      .readFileSync('node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2')
      .toString('base64') +
    ') format("woff2");font-weight:100 900}body{font-family:Geist,Arial,sans-serif}' +
    fs.readFileSync('src/app/(flow)/style.css', 'utf8') +
    '</style><body><div id=app></div><script>' +
    script.replaceAll('</script', '<\\/script') +
    '</script></body></html>',
)

fs.mkdirSync('netlify-demo', { recursive: true })
fs.copyFileSync('ProjectFlow.html', 'netlify-demo/index.html')
if (process.platform === 'darwin') {
  const { execFileSync } = require('node:child_process')
  const archive = execFileSync('/usr/bin/zip', ['-q', '-X', '-', 'index.html'], {
    cwd: 'netlify-demo',
    maxBuffer: 16 * 1024 * 1024,
  })
  fs.writeFileSync('ProjectFlow-Netlify.zip', archive)
}
