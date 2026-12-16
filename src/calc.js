// Motor de cálculo SEGURO: parser recursivo descendente, sem eval()/new Function().
// Gramática:
//   expr    = termo (("+" | "-") termo)*
//   termo   = unario (("*" | "/" | "%") unario)*
//   unario  = "-" unario | "+" unario | potencia
//   potencia= primario ("^" unario)?          (associativa à direita)
//   primario= NUMERO | "(" expr ")"

export class CalcError extends Error {}

const MAX_LEN = 200;
const MAX_DEPTH = 50;

function tokenize(input) {
  const src = String(input)
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/,/g, ".")
    .trim();

  if (src.length === 0) throw new CalcError("Expressão vazia");
  if (src.length > MAX_LEN) throw new CalcError("Expressão muito longa");

  const tokens = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i++;
    } else if (/[0-9.]/.test(ch)) {
      let j = i;
      while (j < src.length && /[0-9.]/.test(src[j])) j++;
      const raw = src.slice(i, j);
      if (!/^(\d+\.?\d*|\.\d+)$/.test(raw)) throw new CalcError("Número inválido");
      tokens.push({ type: "num", value: Number(raw) });
      i = j;
    } else if ("+-*/%^()".includes(ch)) {
      tokens.push({ type: "op", value: ch });
      i++;
    } else {
      throw new CalcError("Caractere inválido");
    }
  }
  return tokens;
}

export function evaluate(input) {
  const tokens = tokenize(input);
  let pos = 0;
  let depth = 0;

  const peek = () => tokens[pos];
  const isOp = (v) => peek()?.type === "op" && peek().value === v;

  function expr() {
    let left = termo();
    while (isOp("+") || isOp("-")) {
      const op = tokens[pos++].value;
      const right = termo();
      left = op === "+" ? left + right : left - right;
    }
    return left;
  }

  function termo() {
    let left = unario();
    while (isOp("*") || isOp("/") || isOp("%")) {
      const op = tokens[pos++].value;
      const right = unario();
      if ((op === "/" || op === "%") && right === 0) {
        throw new CalcError("Divisão por zero");
      }
      if (op === "*") left *= right;
      else if (op === "/") left /= right;
      else left %= right;
    }
    return left;
  }

  function unario() {
    if (isOp("-")) {
      pos++;
      return -unario();
    }
    if (isOp("+")) {
      pos++;
      return unario();
    }
    return potencia();
  }

  function potencia() {
    const base = primario();
    if (isOp("^")) {
      pos++;
      return Math.pow(base, unario());
    }
    return base;
  }

  function primario() {
    const t = peek();
    if (!t) throw new CalcError("Expressão incompleta");
    if (t.type === "num") {
      pos++;
      return t.value;
    }
    if (isOp("(")) {
      pos++;
      if (++depth > MAX_DEPTH) throw new CalcError("Parênteses demais");
      const v = expr();
      if (!isOp(")")) throw new CalcError("Parêntese não fechado");
      pos++;
      depth--;
      return v;
    }
    throw new CalcError("Expressão inválida");
  }

  const result = expr();
  if (pos < tokens.length) throw new CalcError("Expressão inválida");
  if (!Number.isFinite(result)) throw new CalcError("Resultado fora do limite");
  return result;
}

export function format(n) {
  // 12 dígitos significativos elimina ruído de ponto flutuante (0.1 + 0.2)
  return String(Number(n.toPrecision(12)));
}
