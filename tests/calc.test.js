import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluate, format, CalcError } from "../src/calc.js";

test("operações básicas", () => {
  assert.equal(evaluate("2+3"), 5);
  assert.equal(evaluate("10-4"), 6);
  assert.equal(evaluate("6*7"), 42);
  assert.equal(evaluate("9/3"), 3);
  assert.equal(evaluate("10%3"), 1);
});

test("precedência e parênteses", () => {
  assert.equal(evaluate("2+3*4"), 14);
  assert.equal(evaluate("(2+3)*4"), 20);
  assert.equal(evaluate("2^3^2"), 512);
  assert.equal(evaluate("-2^2"), -4);
  assert.equal(evaluate("2*-3"), -6);
});

test("decimais e símbolos visuais", () => {
  assert.equal(evaluate("1,5+1.5"), 3);
  assert.equal(evaluate("6×7÷2"), 21);
  assert.equal(format(evaluate("0.1+0.2")), "0.3");
});

test("erros esperados", () => {
  for (const bad of ["", "1/0", "1%0", "2+", "(1+2", "1+2)", "1..2", "abc", "2**3", "1 2"]) {
    assert.throws(() => evaluate(bad), CalcError, `deveria falhar: "${bad}"`);
  }
});

test("segurança: nunca executa código", () => {
  const attacks = [
    "alert(1)", "constructor.constructor('return 1')()", "process.exit()",
    "1;process.exit()", "`${1}`", "__proto__", "globalThis", "require('fs')",
  ];
  for (const a of attacks) assert.throws(() => evaluate(a), CalcError);
});

test("limites contra DoS", () => {
  assert.throws(() => evaluate("1+".repeat(150) + "1"), CalcError);
  assert.throws(() => evaluate("(".repeat(60) + "1" + ")".repeat(60)), CalcError);
  assert.throws(() => evaluate("9^9^9^9"), CalcError); // Infinity
});
