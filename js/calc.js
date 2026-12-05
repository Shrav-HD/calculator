const display = document.getElementById('display');
const historyBox = document.getElementById('history');
const keys = document.querySelector('.keys');

let current = '0';        // number shown on the screen
let previous = null;      // first number of the calculation
let operator = null;      // +, -, * or /
let waiting = false;      // true right after an operator is pressed
let overwrite = false;    // true after = or %, next digit starts a new number
let hasError = false;
let historyText = '';

const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };

// fixes answers like 0.1 + 0.2 = 0.30000000000000004
const tidy = (num) => Math.round(num * 1e10) / 1e10;

function updateDisplay() {
  display.value = current;
  display.classList.remove('error');
  // make the text smaller for long numbers
  display.style.fontSize = current.length > 12 ? '24px' : '';
  historyBox.value = historyText;
}

function showError(msg) {
  hasError = true;
  display.value = msg;
  display.classList.add('error');
  historyBox.value = '';
}

function inputNumber(n) {
  if (hasError) clearAll();
  if (waiting || overwrite) {
    current = n;
    waiting = false;
    overwrite = false;
    return;
  }
  if (current.replace('-', '').replace('.', '').length >= 12) return; // max 12 digits
  current = current === '0' ? n : current + n;
}

function inputDot() {
  if (hasError) clearAll();
  if (waiting || overwrite) {
    current = '0.';
    waiting = false;
    overwrite = false;
    return;
  }
  if (!current.includes('.')) {
    current += '.';
  }
}

function calculate() {
  const a = previous;
  const b = parseFloat(current);
  let result;

  switch (operator) {
    case '+': result = a + b; break;
    case '-': result = a - b; break;
    case '*': result = a * b; break;
    case '/':
      if (b === 0) {
        showError('Cannot divide by zero');
        return false;
      }
      result = a / b;
      break;
  }

  result = tidy(result);
  if (!isFinite(result) || Math.abs(result) > 1e15) {
    showError('Number too large');
    return false;
  }
  current = String(result);
  return true;
}

function chooseOperator(op) {
  if (hasError) return;

  // two operators in a row - just change the operator
  if (waiting) {
    operator = op;
    historyText = `${previous} ${symbols[op]}`;
    return;
  }

  // 5 + 3 - ... works out 5 + 3 first
  if (operator !== null) {
    if (!calculate()) return;
  }

  previous = parseFloat(current);
  operator = op;
  waiting = true;
  overwrite = false;
  historyText = `${previous} ${symbols[op]}`;
}

function equals() {
  if (hasError || operator === null) return;

  const text = `${previous} ${symbols[operator]} ${current} =`;
  if (!calculate()) return;

  historyText = text;
  previous = null;
  operator = null;
  waiting = false;
  overwrite = true;
}

function percent() {
  if (hasError) return;
  let value = parseFloat(current);

  // 200 + 10% means 10% of 200
  if ((operator === '+' || operator === '-') && !waiting) {
    value = previous * value / 100;
  } else {
    value = value / 100;
  }
  current = String(tidy(value));
  overwrite = true;
}

// C - clears only the number being typed
function clearEntry() {
  if (hasError) {
    clearAll();
    return;
  }
  current = '0';
  waiting = false;
  overwrite = false;
}

// AC - clears everything
function clearAll() {
  current = '0';
  previous = null;
  operator = null;
  waiting = false;
  overwrite = false;
  hasError = false;
  historyText = '';
}

// one click listener for all the buttons
keys.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;

  const { num, op, action } = btn.dataset;

  if (num !== undefined) inputNumber(num);
  else if (op) chooseOperator(op);
  else if (action === 'dot') inputDot();
  else if (action === 'percent') percent();
  else if (action === 'equals') equals();
  else if (action === 'c') clearEntry();
  else if (action === 'ac') clearAll();

  if (!hasError) updateDisplay();
});

// keyboard support
document.addEventListener('keydown', (e) => {
  const k = e.key;

  if (k >= '0' && k <= '9') inputNumber(k);
  else if (k === '.') inputDot();
  else if (['+', '-', '*', '/'].includes(k)) chooseOperator(k);
  else if (k === '%') percent();
  else if (k === 'Enter' || k === '=') {
    e.preventDefault();
    equals();
  }
  else if (k === 'Backspace') clearEntry();
  else if (k === 'Escape') clearAll();
  else return;

  if (!hasError) updateDisplay();
});
