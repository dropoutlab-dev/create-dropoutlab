/* Zero-dependency terminal UI: colors + text / select / confirm prompts. */
import readline from 'node:readline';

const on = process.stdout.isTTY && !process.env.NO_COLOR;
const w = (a, b) => (s) => (on ? `\x1b[${a}m${s}\x1b[${b}m` : String(s));
export const c = { bold: w(1, 22), dim: w(2, 22), red: w(31, 39), green: w(32, 39), cyan: w(36, 39), magenta: w(35, 39), yellow: w(33, 39) };
export const interactive = Boolean(process.stdin.isTTY && process.stdout.isTTY);

export class Cancel extends Error {}

export function text({ message, initial = '', validate }) {
  if (!interactive) return Promise.resolve(initial);
  const hint = initial ? c.dim(` (${initial})`) : '';
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve, reject) => {
    const ask = () => rl.question(`${c.cyan('◆')} ${message}${hint} ${c.dim('›')} `, (raw) => {
      const v = raw.trim() || initial;
      const err = validate?.(v);
      if (err) { console.log(`  ${c.red('✖')} ${err}`); return ask(); }
      rl.close(); resolve(v);
    });
    rl.on('SIGINT', () => { rl.close(); reject(new Cancel()); });
    ask();
  });
}

export function select({ message, options, initial = 0 }) {
  const first = Math.max(0, options.findIndex((o) => !o.disabled));
  const start = options[initial]?.disabled ? first : initial;
  if (!interactive) return Promise.resolve(options[start].value);
  return new Promise((resolve, reject) => {
    let i = start, drawn = 0;
    const { stdin, stdout } = process;
    readline.emitKeypressEvents(stdin);
    stdin.setRawMode(true); stdin.resume();
    stdout.write('\x1b[?25l');
    const row = (o, n) => {
      const hint = o.hint ? c.dim(`  ${o.hint}`) : '';
      if (o.disabled) return `    ${c.dim(o.label)}${hint}`;
      return n === i ? `  ${c.cyan('❯')} ${c.cyan(o.label)}${hint}` : `    ${o.label}${hint}`;
    };
    const draw = () => {
      if (drawn) stdout.write(`\x1b[${drawn}A\x1b[0J`);
      const lines = [`${c.cyan('◆')} ${message}`, ...options.map(row)];
      stdout.write(lines.join('\n') + '\n'); drawn = lines.length;
    };
    const done = (val, label, err) => {
      stdin.off('keypress', onKey); stdin.setRawMode(false); stdin.pause();
      stdout.write(`\x1b[?25h\x1b[${drawn}A\x1b[0J`);
      if (err) return reject(err);
      stdout.write(`${c.green('✔')} ${message} ${c.dim('›')} ${label}\n`); resolve(val);
    };
    const step = (d) => { do { i = (i + d + options.length) % options.length; } while (options[i].disabled); draw(); };
    function onKey(_, k = {}) {
      if (k.ctrl && k.name === 'c') return done(null, '', new Cancel());
      if (k.name === 'up' || k.name === 'k') step(-1);
      else if (k.name === 'down' || k.name === 'j') step(1);
      else if (k.name === 'return') done(options[i].value, options[i].label);
    }
    stdin.on('keypress', onKey);
    draw();
  });
}

export async function confirm({ message, initial = true }) {
  const v = await text({ message: `${message} ${c.dim(initial ? '[Y/n]' : '[y/N]')}`, initial: '' });
  return v === '' ? initial : /^y/i.test(v);
}
