(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.Calculator = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  class ExpressionParser {
    constructor(expression) {
      this.tokens = tokenize(expression);
      this.index = 0;
    }

    parse() {
      const value = this.parseAdditive();
      if (this.index !== this.tokens.length) {
        throw new Error('Unexpected token');
      }
      return value;
    }

    parseAdditive() {
      let value = this.parseMultiplicative();
      while (this.peek('+') || this.peek('-')) {
        const operator = this.tokens[this.index++];
        const right = this.parseMultiplicative();
        value = operator === '+' ? value + right : value - right;
      }
      return value;
    }

    parseMultiplicative() {
      let value = this.parseUnary();
      while (this.peek('*') || this.peek('/')) {
        const operator = this.tokens[this.index++];
        const right = this.parseUnary();
        if (operator === '/' && right === 0) {
          throw new Error('Cannot divide by zero');
        }
        value = operator === '*' ? value * right : value / right;
      }
      return value;
    }

    parseUnary() {
      if (this.peek('+')) {
        this.index++;
        return this.parseUnary();
      }
      if (this.peek('-')) {
        this.index++;
        return -this.parseUnary();
      }
      return this.parsePower();
    }

    parsePower() {
      let value = this.parsePrimary();
      if (this.peek('**')) {
        this.index++;
        value = value ** this.parseUnary();
      }
      return value;
    }

    parsePrimary() {
      const token = this.tokens[this.index++];
      if (typeof token === 'number') return token;
      if (token === '(') {
        const value = this.parseAdditive();
        if (this.tokens[this.index++] !== ')') {
          throw new Error('Missing closing parenthesis');
        }
        return value;
      }
      throw new Error('Expected a number or parenthesis');
    }

    peek(token) {
      return this.tokens[this.index] === token;
    }
  }

  function tokenize(expression) {
    const tokens = [];
    let index = 0;
    while (index < expression.length) {
      const character = expression[index];
      if (/\s/.test(character)) {
        index++;
        continue;
      }
      if (expression.startsWith('**', index)) {
        tokens.push('**');
        index += 2;
        continue;
      }
      if ('+-*/()'.includes(character)) {
        tokens.push(character);
        index++;
        continue;
      }
      const match = expression.slice(index).match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?/i);
      if (!match) throw new Error('Invalid character');
      tokens.push(Number(match[0]));
      index += match[0].length;
    }
    return tokens;
  }

  function evaluateExpression(expression) {
    if (typeof expression !== 'string' || !expression.trim()) {
      throw new Error('Enter an expression');
    }
    const result = new ExpressionParser(expression).parse();
    if (!Number.isFinite(result)) {
      throw new Error('Result is outside the supported range');
    }
    return result;
  }

  function createCalculatorState() {
    let isRad = true;
    let memoryValue = 0;
    let shouldResetDisplay = false;

    function getElements() {
      const display = document.getElementById('display');
      const history = document.getElementById('history');
      const modeIndicator = document.getElementById('deg-rad-indicator');
      const toggleButton = document.getElementById('toggle-mode');
      if (!(display instanceof HTMLInputElement) ||
          !(history instanceof HTMLElement) ||
          !(modeIndicator instanceof HTMLElement) ||
          !(toggleButton instanceof HTMLElement)) {
        throw new Error('Calculator elements are unavailable');
      }
      return { display, history, modeIndicator, toggleButton };
    }

    function press(value) {
      const { display } = getElements();
      if (display.value === '0' || display.value === 'Error' || shouldResetDisplay) {
        display.value = value;
        shouldResetDisplay = false;
      } else {
        display.value += value;
      }
    }

    function pressSci(type) {
      const { display, history } = getElements();
      if (type === 'π' || type === 'e') {
        display.value = type === 'π' ? String(Math.PI) : String(Math.E);
        history.innerText = type;
        shouldResetDisplay = true;
        return;
      }

      const current = Number(display.value);
      if (!Number.isFinite(current)) return;
      shouldResetDisplay = true;
      history.innerText = `${type}(${display.value})`;

      function setResult(value) {
        display.value = Number.isFinite(value) ? String(value) : 'Error';
      }

      switch (type) {
        case 'sin':
          setResult(Math.sin(isRad ? current : current * Math.PI / 180));
          break;
        case 'cos':
          setResult(Math.cos(isRad ? current : current * Math.PI / 180));
          break;
        case 'tan':
          setResult(Math.tan(isRad ? current : current * Math.PI / 180));
          break;
        case 'ln':
          setResult(Math.log(current));
          break;
        case 'log':
          setResult(Math.log10(current));
          break;
        case 'sqrt':
          setResult(Math.sqrt(current));
          break;
        case 'sqr':
          setResult(current ** 2);
          break;
        case 'percent':
          setResult(current / 100);
          break;
        case 'pow':
          press('**');
          shouldResetDisplay = false;
          history.innerText = '';
          break;
        case 'exp':
          press('*10**');
          shouldResetDisplay = false;
          history.innerText = '';
          break;
        case 'fact':
          display.value = String(factorial(current));
          break;
      }
    }

    function factorial(value) {
      if (value < 0 || !Number.isInteger(value) || value > 170) return 'Error';
      if (value === 0 || value === 1) return 1;
      let result = 1;
      for (let index = 2; index <= value; index++) result *= index;
      return result;
    }

    function toggleDegRad() {
      const { modeIndicator, toggleButton } = getElements();
      isRad = !isRad;
      modeIndicator.innerText = isRad ? 'RAD' : 'DEG';
      toggleButton.innerText = isRad ? 'DEG' : 'RAD';
    }

    function clearDisplay() {
      const { display, history } = getElements();
      display.value = '0';
      history.innerText = '';
      shouldResetDisplay = false;
    }

    function backspace() {
      const { display } = getElements();
      if (display.value === 'Error') {
        display.value = '0';
      } else if (display.value.length > 1) {
        display.value = display.value.slice(0, -1);
      } else {
        display.value = '0';
      }
    }

    function setMemory(action) {
      const { display } = getElements();
      const current = Number(display.value);
      if (!Number.isFinite(current)) return;
      if (action === 'M+') {
        memoryValue += current;
        shouldResetDisplay = true;
      } else if (action === 'MR') {
        display.value = String(memoryValue);
        shouldResetDisplay = false;
      }
    }

    function calculate() {
      const { display, history } = getElements();
      try {
        const expression = display.value;
        const result = evaluateExpression(expression);
        history.innerText = `${expression} =`;
        display.value = String(Number(result.toFixed(10)));
        shouldResetDisplay = true;
      } catch {
        display.value = 'Error';
        history.innerText = 'Invalid expression';
        shouldResetDisplay = true;
      }
    }

    function handleKeydown(event) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (/^[0-9.+\-*/()]$/.test(event.key)) {
        event.prevent();
        press(event.key);
      } else if (event.key === 'Enter' || event.key === '=') {
        event.prevent();
        calculate();
      } else if (event.key === 'Backspace') {
        event.prevent();
        backspace();
      } else if (event.key === 'Escape' || event.key === 'Delete') {
        event.prevent();
        clearDisplay();
      }
    }

    return {
      press,
      pressSci,
      factorial,
      toggleDegRad,
      clearDisplay,
      backspace,
      setMemory,
      calculate,
      handleKeydown
    };
  }

  function initializeCalculator() {
    const calculator = createCalculatorState();
    const api = {
      evaluateExpression,
      createCalculatorState,
      ...calculator
    };
    Object.assign(globalThis, {
      press: calculator.press,
      pressSci: calculator.pressSci,
      toggleDegRad: calculator.toggleDegRad,
      clearDisplay: calculator.clearDisplay,
      backspace: calculator.backspace,
      setMemory: calculator.setMemory,
      calculate: calculator.calculate
    });
    document.addEventListener('keydown', calculator.handleKeydown);
    return api;
  }

  if (typeof document !== 'undefined') {
    initializeCalculator();
  }

  return {
    evaluateExpression,
    createCalculatorState
  };
});
