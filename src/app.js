// exported initializer for clarity
export default function initCalculator() {
  // If DOM not ready, wait. This makes the module safe no matter where it's included.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setup);
  } else {
    setup();
  }

  function setup() {
    const display = document.querySelector('.display');
    const buttons = document.querySelector('.buttons');

    let currentInput = '';

    if (!display || !buttons) {
      console.error('Calculator DOM elements missing.');
      return;
    }

    // handle clicks on button container (event delegation)
    buttons.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;

      const value = b.getAttribute('data-value');
      const action = b.getAttribute('data-action');

      if (action === 'clear') {
        clearAll();
        return;
      }
      if (action === 'backspace') {
        backspace();
        return;
      }
      if (action === 'equals') {
        calculate();
        return;
      }
      if (value != null) {
        handleInput(value);
        return;
      }
    });

    // keyboard support
    window.addEventListener('keydown', (e) => {
      // allow digits and operators, Enter for =, Backspace, Escape for clear
      const allowed = '0123456789+-*/().%';
      if (allowed.includes(e.key)) {
        e.preventDefault();
        handleInput(e.key);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        calculate();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        backspace();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        clearAll();
      }
    });

    // functions
    function updateDisplay() {
      display.value = currentInput || '0';
    }

    function handleInput(value) {
      // Keep things safe: replace multiply/divide glyphs if any
      if (value === '×') value = '*';
      if (value === '÷') value = '/';

      // prevent two operators in a row (basic guard)
      const last = currentInput.slice(-1);
      if ('+-*/%'.includes(value) && ('+-*/%'.includes(last) || currentInput === '')) {
        // if user types operator first, ignore (except minus for negatives could be allowed)
        if (value === '-' && currentInput === '') {
          currentInput = '-';
        }
        return;
      }

      currentInput += value;
      updateDisplay();
    }

    function clearAll() {
      currentInput = '';
      updateDisplay();
    }

    function backspace() {
      currentInput = currentInput.slice(0, -1);
      updateDisplay();
    }

    function calculate() {
      if (!currentInput) return;
      try {
        // final sanitization: disallow letters and unsafe chars
        if (/[^0-9+\-*/().% ]/.test(currentInput)) {
          throw new Error('Invalid characters');
        }

        // Replace '%' with '/100' when used as percentage after a number is tricky;
        // For simplicity, treat a standalone 50% as 50/100
        const safeExpr = currentInput.replace(/%/g, '/100');

        // Use Function constructor (slightly safer than eval) in strict mode
        // This will throw on syntax errors.
        const result = Function(`"use strict"; return (${safeExpr})`)();

        // handle Infinity / NaN
        if (!isFinite(result) || Number.isNaN(result)) {
          display.value = 'Error';
          currentInput = '';
          return;
        }

        // trim long floats
        currentInput = Number.isFinite(result) && Number(result) % 1 !== 0
          ? Number(result).toPrecision(12).replace(/(?:\.0+|(\.\d+?)0+)$/, '$1')
          : String(result);

        updateDisplay();
      } catch (err) {
        display.value = 'Error';
        currentInput = '';
        console.warn('Calculation error:', err);
      }
    }

    // initial screen
    updateDisplay();
  }
}