#!/usr/bin/env node
const c = { reset: '\x1b[0m', cyan: '\x1b[36m', magenta: '\x1b[35m', green: '\x1b[32m', yellow: '\x1b[33m', dim: '\x1b[2m' };

function colorize(json: string): string {
  return json
    .replace(/"([^"]+)":/g, `${c.cyan}"$1"${c.reset}:`)
    .replace(/: "([^"]+)"/g, `: ${c.green}"$1"${c.reset}`)
    .replace(/: (\d+)/g, `: ${c.yellow}$1${c.reset}`)
    .replace(/: (true|false|null)/g, `: ${c.magenta}$1${c.reset}`);
}

function format(input: string, minify = false): string {
  try {
    const obj = JSON.parse(input);
    return minify ? JSON.stringify(obj) : colorize(JSON.stringify(obj, null, 2));
  } catch { return `${c.yellow}Invalid JSON${c.reset}`; }
}

function query(input: string, path: string): string {
  try {
    const obj = JSON.parse(input);
    const parts = path.split('.').filter(Boolean);
    let result: any = obj;
    for (const p of parts) result = result?.[p];
    return JSON.stringify(result, null, 2);
  } catch { return 'Error'; }
}

const args = process.argv.slice(2);
if (args.includes('--version')) { console.log('sky-json v1.0.0'); process.exit(0); }
if (args.includes('--help') || args.length === 0) {
  console.log(`\n${c.magenta}📋 sky-json${c.reset}\n\nUsage:\n  echo '{"a":1}' | sky-json           Format\n  echo '{"a":1}' | sky-json --minify  Minify\n  echo '{"a":1}' | sky-json .a        Query\n`);
  process.exit(0);
}

let input = '';
process.stdin.on('data', chunk => input += chunk);
process.stdin.on('end', () => {
  if (args.includes('--minify')) console.log(format(input.trim(), true));
  else if (args[0]?.startsWith('.')) console.log(query(input.trim(), args[0]));
  else console.log('\n' + format(input.trim()) + '\n');
});
