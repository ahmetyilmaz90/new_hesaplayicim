/**
 * Güvenli formül ayrıştırıcı ve değerlendirici.
 *
 * ÖNEMLİ: `new Function()` veya `eval()` KULLANILMAZ.
 *
 * Formül metni önce token'lara ayrılır (tokenize), sonra küçük bir
 * recursive-descent parser ile bir AST'ye (Abstract Syntax Tree)
 * dönüştürülür. Sadece şunlara izin verilir:
 *   - sayılar (3, 4.5 ...)
 *   - tanımlı değişkenler (hesaplayıcının inputları)
 *   - beyaz listedeki fonksiyon isimleri (ALLOWED_FUNCTIONS)
 *   - + - * / ^ ( ) ,
 *
 * Üye erişimi ("."), ok fonksiyonu ("=>"), atama ("="), karşılaştırma
 * (">" "<"), şablon literal ("`"), köşeli parantez ("[]") gibi JS
 * sözdizimleri bu dilbilgisinde (grammar) hiç tanımlı değil — bu
 * karakterlerle karşılaşan tokenizer, formülü doğrudan reddeder.
 * Yani "engelleme listesi" değil, "sadece bunlara izin var" (whitelist)
 * mantığıyla çalışıyoruz.
 */

export const ALLOWED_FUNCTIONS = [
  'factorial', 'sqrt', 'pow', 'abs', 'round', 'floor', 'ceil', 'log',
  'toplam', 'ortalama', 'varyans', 'sapma', 'enkucuk', 'enbuyuk', 'say', 'medyan',
];

// Fonksiyon gibi çağrılmayan, doğrudan bir sayısal değere karşılık gelen sabitler.
export const ALLOWED_CONSTANTS = { pi: Math.PI };

export class FormulaError extends Error {}

function tokenize(formula) {
  const str = String(formula);
  const tokens = [];
  let pos = 0;
  const len = str.length;

  const NUM = /\d+(?:\.\d+)?/y;
  const IDENT = /[a-zA-Z_][a-zA-Z0-9_]*/y;
  const OP = /[+\-*/^(),]/y;
  const WS = /\s+/y;

  while (pos < len) {
    WS.lastIndex = pos;
    const ws = WS.exec(str);
    if (ws) {
      pos += ws[0].length;
      continue;
    }
    if (pos >= len) break;

    NUM.lastIndex = pos;
    const numMatch = NUM.exec(str);
    if (numMatch) {
      tokens.push({ type: 'num', value: parseFloat(numMatch[0]) });
      pos += numMatch[0].length;
      continue;
    }

    IDENT.lastIndex = pos;
    const identMatch = IDENT.exec(str);
    if (identMatch) {
      tokens.push({ type: 'ident', value: identMatch[0] });
      pos += identMatch[0].length;
      continue;
    }

    OP.lastIndex = pos;
    const opMatch = OP.exec(str);
    if (opMatch) {
      tokens.push({ type: 'op', value: opMatch[0] });
      pos += opMatch[0].length;
      continue;
    }

    throw new FormulaError(`Formülde izin verilmeyen karakter: "${str[pos]}"`);
  }

  return tokens;
}

function parse(tokens, declaredVars) {
  let i = 0;

  const peek = () => tokens[i];
  const next = () => tokens[i++];

  function expectOp(op) {
    const t = next();
    if (!t || t.type !== 'op' || t.value !== op) {
      throw new FormulaError(`Formül hatalı: "${op}" bekleniyordu.`);
    }
  }

  function parseExpression() {
    let node = parseTerm();
    while (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
      const op = next().value;
      node = { type: 'binary', op, left: node, right: parseTerm() };
    }
    return node;
  }

  function parseTerm() {
    let node = parsePower();
    while (peek() && peek().type === 'op' && (peek().value === '*' || peek().value === '/')) {
      const op = next().value;
      node = { type: 'binary', op, left: node, right: parsePower() };
    }
    return node;
  }

  // '^' sağdan sola birleşir: 2^3^2 => 2^(3^2)
  function parsePower() {
    const node = parseUnary();
    if (peek() && peek().type === 'op' && peek().value === '^') {
      next();
      return { type: 'binary', op: '^', left: node, right: parsePower() };
    }
    return node;
  }

  function parseUnary() {
    if (peek() && peek().type === 'op' && peek().value === '-') {
      next();
      return { type: 'unary', op: '-', arg: parseUnary() };
    }
    return parsePrimary();
  }

  function parsePrimary() {
    const t = next();
    if (!t) throw new FormulaError('Formül eksik veya beklenmedik şekilde bitiyor.');

    if (t.type === 'num') return { type: 'num', value: t.value };

    if (t.type === 'ident') {
      // Fonksiyon çağrısı: isim(...)
      if (peek() && peek().type === 'op' && peek().value === '(') {
        next(); // '('
        const args = [];
        if (!(peek() && peek().type === 'op' && peek().value === ')')) {
          args.push(parseExpression());
          while (peek() && peek().type === 'op' && peek().value === ',') {
            next();
            args.push(parseExpression());
          }
        }
        expectOp(')');

        if (!ALLOWED_FUNCTIONS.includes(t.value)) {
          throw new FormulaError(`Bilinmeyen fonksiyon: "${t.value}"`);
        }
        return { type: 'call', name: t.value, args };
      }

      // Değişken veya sabit
      if (!declaredVars.includes(t.value) && !(t.value in ALLOWED_CONSTANTS)) {
        throw new FormulaError(`Bilinmeyen değişken: "${t.value}"`);
      }
      return { type: 'var', name: t.value };
    }

    if (t.type === 'op' && t.value === '(') {
      const node = parseExpression();
      expectOp(')');
      return node;
    }

    throw new FormulaError(`Formülde beklenmedik ifade: "${t.value}"`);
  }

  const ast = parseExpression();
  if (i !== tokens.length) {
    throw new FormulaError(`Formülde fazladan/anlaşılamayan ifade: "${tokens[i].value}"`);
  }
  return ast;
}

function evaluate(node, scope, funcMap) {
  switch (node.type) {
    case 'num':
      return node.value;

    case 'var':
      if (node.name in scope) return scope[node.name];
      if (node.name in ALLOWED_CONSTANTS) return ALLOWED_CONSTANTS[node.name];
      throw new FormulaError(`Tanımsız değişken: "${node.name}"`);

    case 'unary':
      return -evaluate(node.arg, scope, funcMap);

    case 'binary': {
      const l = evaluate(node.left, scope, funcMap);
      const r = evaluate(node.right, scope, funcMap);
      switch (node.op) {
        case '+': return l + r;
        case '-': return l - r;
        case '*': return l * r;
        case '/': return l / r;
        case '^': return Math.pow(l, r);
        default: throw new FormulaError(`Bilinmeyen operatör: "${node.op}"`);
      }
    }

    case 'call': {
      const fn = funcMap[node.name];
      if (typeof fn !== 'function') {
        throw new FormulaError(`Bilinmeyen fonksiyon: "${node.name}"`);
      }
      const args = node.args.map((a) => evaluate(a, scope, funcMap));
      return fn(...args);
    }

    default:
      throw new FormulaError('Geçersiz formül düğümü.');
  }
}

/**
 * Formülün güvenli gramere uyup uymadığını kontrol eder (hesaplama yapmaz).
 * Create.jsx içinde, kaydetmeden önce kullanıcıya anında hata göstermek için kullanılır.
 */
export function validateFormula(formula, declaredVars) {
  try {
    const tokens = tokenize(formula);
    parse(tokens, declaredVars);
    return { valid: true, error: null };
  } catch (e) {
    return { valid: false, error: e.message };
  }
}

/**
 * Formülü verilen scope (değişken değerleri) ve funcMap (izin verilen
 * fonksiyonlar) ile güvenli şekilde hesaplar. `new Function`/`eval` yerine
 * bunu kullan.
 */
export function evaluateFormula(formula, scope, funcMap) {
  const declaredVars = Object.keys(scope);
  const tokens = tokenize(formula);
  const ast = parse(tokens, declaredVars);
  return evaluate(ast, scope, funcMap);
}