import { evaluate, format, CalcError } from "./calc.js";

const exprEl = document.getElementById("expr");
const resultEl = document.getElementById("result");
const ALLOWED = /^[0-9+\-*/%^().]$/;

let expr = "";

function render(result = "") {
  exprEl.textContent = expr || "0";
  resultEl.textContent = result;
  resultEl.classList.toggle("error", result.startsWith("⚠"));
}

function calculate() {
  if (!expr) return;
  try {
    const out = format(evaluate(expr));
    expr = out;
    render("");
  } catch (e) {
    if (e instanceof CalcError) render("⚠ " + e.message);
    else render("⚠ Erro inesperado");
  }
}

function press(key) {
  switch (key) {
    case "C":
      expr = "";
      break;
    case "⌫":
      expr = expr.slice(0, -1);
      break;
    case "=":
      return calculate();
    default:
      if (expr.length >= 200) return;
      expr += key;
  }
  render("");
}

document.querySelector(".keys").addEventListener("click", (ev) => {
  const btn = ev.target.closest("button[data-key]");
  if (btn) press(btn.dataset.key);
});

document.addEventListener("keydown", (ev) => {
  if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
  if (ev.key === "Enter" || ev.key === "=") {
    ev.preventDefault();
    press("=");
  } else if (ev.key === "Backspace") press("⌫");
  else if (ev.key === "Escape") press("C");
  else if (ALLOWED.test(ev.key)) press(ev.key);
});

render();
