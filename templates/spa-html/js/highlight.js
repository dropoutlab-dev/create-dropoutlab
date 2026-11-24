/* Tiny regex highlighter → .tok-* spans (keeps canvas.css working). Not a parser. */
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const KW = /^(?:const|let|var|function|return|if|else|for|while|import|export|from|default|async|await|new|class|extends|try|catch|throw|true|false|null|undefined|typeof|of|in)$/;

export function highlight(code) {
  const re = /(\/\/[^\n]*|#[^\n]*)|(`(?:\\.|[^`\\])*`|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*")|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)(?=\s*\()|([A-Za-z_$][\w$]*)|(=>|[=+\-*/%<>!&|?:]+)/g;
  let out = '', last = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index));
    last = re.lastIndex;
    const [t, com, str, num, fn, word, op] = m;
    if (com) out += `<span class="tok-com">${esc(t)}</span>`;
    else if (str) out += `<span class="tok-str">${esc(t)}</span>`;
    else if (num) out += `<span class="tok-num">${t}</span>`;
    else if (fn) out += KW.test(t) ? `<span class="tok-kw">${t}</span>` : `<span class="tok-fn">${t}</span>`;
    else if (word) out += KW.test(t) ? `<span class="tok-kw">${t}</span>` : esc(t);
    else if (op) out += `<span class="tok-op">${esc(t)}</span>`;
  }
  return out + esc(code.slice(last));
}
