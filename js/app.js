const numberToWords = (num) => {
  if (num === 0) return 'Zero rupees only';
  if (!num) return '';

  const a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const inWords = (n) => {
    if (n < 20) return a[n];
    if (n < 100) return b[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + a[n % 10] : '');
    if (n < 1000) return a[Math.floor(n / 100)] + 'Hundred ' + (n % 100 !== 0 ? 'and ' + inWords(n % 100) : '');
    return '';
  };

  const n = Math.floor(num);
  const crores = Math.floor(n / 10000000);
  const lakhs = Math.floor((n % 10000000) / 100000);
  const thousands = Math.floor((n % 100000) / 1000);
  const remaining = n % 1000;

  let res = '';
  if (crores > 0) res += inWords(crores) + 'Crore ';
  if (lakhs > 0) res += inWords(lakhs) + 'Lakh ';
  if (thousands > 0) res += inWords(thousands) + 'Thousand ';
  if (remaining > 0) res += inWords(remaining);

  return res.trim() + ' Rupees Only';
};

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Month & Year
  const currentDate = new Date();
  const currentMonth = String(currentDate.getMonth() + 1).padStart(2, '0');
  const currentYear = String(currentDate.getFullYear());
  const monthYearStr = currentMonth + currentYear;

  const monthYearInputs = document.querySelectorAll('.month-year-digits input');
  monthYearInputs.forEach((input, i) => {
    input.value = monthYearStr[i] || '';
  });

  const inputs = document.querySelectorAll('input, textarea');

  const updateCalculations = () => {
    const grossInput = document.getElementById('grossAmount');
    const deductionsInput = document.getElementById('deductions');
    const netInput = document.getElementById('netAmount');
    const netInputDisplay = document.getElementById('netAmountDisplay');
    const amountDigits = document.querySelectorAll('.amount-digits input');

    const formatCurrency = (num) => {
      if (isNaN(num) || num === 0) return '';
      return new Intl.NumberFormat('en-IN').format(num);
    };

    const gross = parseFloat(grossInput.value.replace(/,/g, '')) || 0;

    // Strictly keep deductions equal to gross at all times
    deductionsInput.value = grossInput.value;
    autoResizeInput(deductionsInput);

    const deductions = gross;
    const net = 0;

    const netValue = (gross === 0) ? '' : '0/-';

    netInput.value = netValue;
    if (netInputDisplay) netInputDisplay.value = (gross === 0) ? '' : formatCurrency(gross) + '/-';

    // Page 2 fields
    const grantAmountNumber = document.getElementById('grantAmountNumber');
    const grantAmountNumber2 = document.getElementById('grantAmountNumber2');
    if (grantAmountNumber) grantAmountNumber.value = (gross === 0) ? '' : formatCurrency(gross) + '/-';
    if (grantAmountNumber2) grantAmountNumber2.value = (gross === 0) ? '' : formatCurrency(gross) + '/-';

    const words = gross !== 0 ? numberToWords(gross) : '';
    let line1 = words;
    let line2 = '';

    if (words.length > 40) {
      const splitIdx = words.substring(0, 45).lastIndexOf(' ');
      if (splitIdx > 0) {
        line1 = words.substring(0, splitIdx);
        line2 = words.substring(splitIdx + 1);
      }
    }

    document.querySelectorAll('.grantAmountWords').forEach(el => el.value = line1);
    document.querySelectorAll('.grantAmountWordsContinued').forEach(el => el.value = line2);

    // Update Challan (Dynamic Box Count)
    const challanAmountStr = (gross === 0) ? '' : String(Math.floor(gross));
    document.querySelectorAll('.challan-amount-digits').forEach(container => {
      // Clear existing boxes
      container.innerHTML = '';

      // Add boxes for each digit
      for (let i = 0; i < challanAmountStr.length; i++) {
        const input = document.createElement('input');
        input.type = 'text';
        input.maxLength = 1;
        input.value = challanAmountStr[i];
        container.appendChild(input);
      }

      // If empty, maybe add one empty box? User said "INCREASE OR DECREASE", 
      // so if 0, maybe 0 boxes or 1 empty. Let's do 0 boxes if gross is 0.
    });

    const challanAmountWords = document.getElementById('challanAmountWords');
    const challanAmountWordsDup = document.getElementById('challanAmountWordsDup');
    const challanAmountWordsOrig = document.getElementById('challanAmountWordsOrig');
    if (challanAmountWords) challanAmountWords.value = words;
    if (challanAmountWordsDup) challanAmountWordsDup.value = words;
    if (challanAmountWordsOrig) challanAmountWordsOrig.value = words;
  };

  inputs.forEach(input => {
    input.addEventListener('input', (e) => {
      // Sync Challan Columns
      const challanColumn = e.target.closest('.challan-column');
      if (challanColumn) {
        const allColumns = document.querySelectorAll('.challan-column');
        const columnIndex = Array.from(allColumns).indexOf(challanColumn);
        const inputInColumn = Array.from(challanColumn.querySelectorAll('input'));
        const inputIndex = inputInColumn.indexOf(e.target);

        if (inputIndex !== -1) {
          allColumns.forEach((col, idx) => {
            if (idx !== columnIndex) {
              const targetInput = col.querySelectorAll('input')[inputIndex];
              if (targetInput) {
                targetInput.value = e.target.value;
              }
            }
          });
        }
      }

      // Handle BoxRow style inputs auto-focus
      if (e.target.parentElement.classList.contains('form-box')) {
        const sibling = e.target.nextElementSibling;
        if (sibling && e.target.value.length === 1) {
          sibling.focus();
        }
      }
    });

    // Live comma formatting and sync
    if (input.id === 'grossAmount' || input.id === 'deductions' || input.classList.contains('amount-field')) {
      input.addEventListener('input', (e) => {
        const target = e.target;
        const start = target.selectionStart;
        const end = target.selectionEnd;
        const oldValue = target.value;

        // Remove non-digit characters except for comma handling
        let rawValue = target.value.replace(/,/g, '');

        // Enforce 10-digit limit
        if (rawValue.length > 10) {
          rawValue = rawValue.substring(0, 10);
        }

        if (!isNaN(rawValue) && rawValue.length > 0) {
          const formatted = new Intl.NumberFormat('en-IN').format(rawValue);
          target.value = formatted;

          // Adjust cursor position
          const diff = formatted.length - oldValue.length;
          target.setSelectionRange(start + diff, end + diff);
        }

        if (input.id === 'grossAmount' || input.id === 'deductions') {
          updateCalculations();
          autoResizeInput(target);
        }
      });

      input.addEventListener('blur', () => {
        const val = parseFloat(input.value.replace(/,/g, '')) || 0;
        if (val > 0) {
          input.value = new Intl.NumberFormat('en-IN').format(val);
          if (input.id === 'grossAmount' || input.id === 'deductions') {
            autoResizeInput(input);
          }
        }
      });

      input.addEventListener('focus', () => {
        if (input.id === 'grossAmount' || input.id === 'deductions') {
          autoResizeInput(input);
        }
      });
    }
  });

  window.printForm = () => {
    window.print();
  };

  // Auto-resize inputs
  const autoResizeInput = (input) => {
    // Create a temporary span to measure text width
    const span = document.createElement('span');
    span.style.visibility = 'hidden';
    span.style.position = 'absolute';
    span.style.whiteSpace = 'pre';
    span.style.font = window.getComputedStyle(input).font;
    span.innerText = input.value || input.placeholder || '';
    document.body.appendChild(span);

    // Set width (minimum 80px)
    const newWidth = Math.max(80, span.offsetWidth + 10);
    input.style.width = newWidth + 'px';

    document.body.removeChild(span);
  };

  const autoResizeFields = ['grossAmount', 'deductions'];
  autoResizeFields.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', () => autoResizeInput(el));
      // Initial resize
      autoResizeInput(el);
    }
  });

  // Initial calculation
  updateCalculations();
});
