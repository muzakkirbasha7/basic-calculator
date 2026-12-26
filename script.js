"use strict";

const resultElement = document.getElementById("result");
const historyElement = document.getElementById("history");

let currentValue = "0";
let previousValue = null;
let operator = null;
let waitingForOperand = false;

const operatorSymbols = {
  "+": "+",
  "-": "−",
  "*": "×",
  "/": "÷",
};

function formatValue(value) {
  if (value === "Error") return value;

  const number = Number(value);
  if (!Number.isFinite(number)) return "Error";

  // Avoid long floating-point results such as 0.30000000000000004.
  return String(Number(number.toPrecision(12)));
}

function updateDisplay() {
  resultElement.textContent = currentValue;

  if (previousValue !== null && operator) {
    historyElement.textContent = `${previousValue} ${operatorSymbols[operator]}`;
  } else {
    historyElement.textContent = "";
  }
}

function inputDigit(digit) {
  if (currentValue === "Error" || waitingForOperand) {
    currentValue = digit;
    waitingForOperand = false;
  } else {
    currentValue = currentValue === "0" ? digit : currentValue + digit;
  }
  updateDisplay();
}

function inputDecimal() {
  if (currentValue === "Error" || waitingForOperand) {
    currentValue = "0.";
    waitingForOperand = false;
  } else if (!currentValue.includes(".")) {
    currentValue += ".";
  }
  updateDisplay();
}

function calculate(first, second, operation) {
  switch (operation) {
    case "+":
      return first + second;
    case "-":
      return first - second;
    case "*":
      return first * second;
    case "/":
      return second === 0 ? NaN : first / second;
    default:
      return second;
  }
}

function handleOperator(nextOperator) {
  const inputValue = Number(currentValue);

  if (currentValue === "Error") return;

  if (previousValue !== null && operator && !waitingForOperand) {
    const result = calculate(previousValue, inputValue, operator);
    currentValue = formatValue(String(result));

    if (currentValue === "Error") {
      previousValue = null;
      operator = null;
      waitingForOperand = true;
      updateDisplay();
      return;
    }

    previousValue = Number(currentValue);
  } else {
    previousValue = inputValue;
  }

  operator = nextOperator;
  waitingForOperand = true;
  updateDisplay();
}

function handleEquals() {
  if (previousValue === null || !operator || currentValue === "Error") return;

  const secondValue = Number(currentValue);
  const result = calculate(previousValue, secondValue, operator);

  historyElement.textContent =
    `${previousValue} ${operatorSymbols[operator]} ${secondValue} =`;
  currentValue = formatValue(String(result));
  previousValue = null;
  operator = null;
  waitingForOperand = true;
  resultElement.textContent = currentValue;
}

function clearCalculator() {
  currentValue = "0";
  previousValue = null;
  operator = null;
  waitingForOperand = false;
  updateDisplay();
}

function backspace() {
  if (waitingForOperand || currentValue === "Error") {
    clearCalculator();
    return;
  }

  currentValue = currentValue.length > 1 ? currentValue.slice(0, -1) : "0";
  if (currentValue === "-") currentValue = "0";
  updateDisplay();
}

function percent() {
  if (currentValue === "Error") return;
  currentValue = formatValue(String(Number(currentValue) / 100));
  updateDisplay();
}

function negate() {
  if (currentValue === "Error" || currentValue === "0") return;
  currentValue = currentValue.startsWith("-")
    ? currentValue.slice(1)
    : `-${currentValue}`;
  updateDisplay();
}

document.querySelectorAll("[data-digit]").forEach((button) => {
  button.addEventListener("click", () => inputDigit(button.dataset.digit));
});

document.querySelectorAll("[data-operator]").forEach((button) => {
  button.addEventListener("click", () =>
    handleOperator(button.dataset.operator)
  );
});

document.querySelectorAll("[data-action]").forEach((button) => {
  button.addEventListener("click", () => {
    switch (button.dataset.action) {
      case "clear":
        clearCalculator();
        break;
      case "backspace":
        backspace();
        break;
      case "percent":
        percent();
        break;
      case "negate":
        negate();
        break;
      case "decimal":
        inputDecimal();
        break;
      case "equals":
        handleEquals();
        break;
    }
  });
});

document.addEventListener("keydown", (event) => {
  if (/^[0-9]$/.test(event.key)) {
    inputDigit(event.key);
  } else if (["+", "-", "*", "/"].includes(event.key)) {
    handleOperator(event.key);
  } else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    handleEquals();
  } else if (event.key === ".") {
    inputDecimal();
  } else if (event.key === "Backspace") {
    backspace();
  } else if (event.key === "Escape") {
    clearCalculator();
  } else if (event.key === "%") {
    percent();
  }
});

updateDisplay();
