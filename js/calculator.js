/* ==========================================================================
   PayHourCalc.com — Calculator Engine
   ========================================================================== */

(function () {
  'use strict';

  /* ---------- Helpers ---------- */

  // Parse "HH:MM" (24h, from <input type="time">) into minutes since midnight
  function timeToMinutes(timeStr) {
    if (!timeStr) return null;
    const [h, m] = timeStr.split(':').map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) return null;
    return h * 60 + m;
  }

  function minutesToHM(totalMinutes) {
    const sign = totalMinutes < 0 ? '-' : '';
    const abs = Math.abs(totalMinutes);
    const h = Math.floor(abs / 60);
    const m = Math.round(abs % 60);
    return { h, m, sign };
  }

  function formatHM(totalMinutes) {
    const { h, m, sign } = minutesToHM(totalMinutes);
    return `${sign}${h}h ${String(m).padStart(2, '0')}m`;
  }

  function formatDecimal(totalMinutes) {
    return (totalMinutes / 60).toFixed(2);
  }

  function formatMoney(amount) {
    const sign = amount < 0 ? '-' : '';
    return `${sign}$${Math.abs(amount).toFixed(2)}`;
  }

  /**
   * Core calculation: given start/end (minutes since midnight) and break (minutes),
   * returns worked minutes. Handles overnight shifts (end < start => crosses midnight).
   */
  function computeWorkedMinutes(startMin, endMin, breakMin) {
    let diff = endMin - startMin;
    if (diff <= 0) diff += 24 * 60; // crosses midnight
    diff -= (breakMin || 0);
    return Math.max(diff, 0);
  }

  function splitRegularOvertime(workedMinutes, thresholdHours) {
    const thresholdMin = thresholdHours * 60;
    if (workedMinutes <= thresholdMin) {
      return { regular: workedMinutes, overtime: 0 };
    }
    return { regular: thresholdMin, overtime: workedMinutes - thresholdMin };
  }

  function calcPay(regularMin, overtimeMin, hourlyRate, otMultiplier) {
    if (!hourlyRate || hourlyRate <= 0) return null;
    const regularPay = (regularMin / 60) * hourlyRate;
    const overtimePay = (overtimeMin / 60) * hourlyRate * otMultiplier;
    return { regularPay, overtimePay, totalPay: regularPay + overtimePay };
  }

  window.PayHourCalc = {
    timeToMinutes,
    minutesToHM,
    formatHM,
    formatDecimal,
    formatMoney,
    computeWorkedMinutes,
    splitRegularOvertime,
    calcPay,
  };

  /* ==========================================================================
     SINGLE-DAY CALCULATOR
     ========================================================================== */

  function initSingleCalc() {
    const form = document.getElementById('singleCalcForm');
    if (!form) return;

    const startInput = document.getElementById('startTime');
    const endInput = document.getElementById('endTime');
    const breakInput = document.getElementById('breakMinutes');
    const rateInput = document.getElementById('hourlyRate');
    const thresholdInput = document.getElementById('otThreshold');
    const multiplierInput = document.getElementById('otMultiplier');
    const errorBox = document.getElementById('singleError');
    const board = document.getElementById('singleResults');

    const advToggle = document.getElementById('singleAdvToggle');
    const advPanel = document.getElementById('singleAdvPanel');
    if (advToggle && advPanel) {
      advToggle.addEventListener('click', () => {
        advPanel.classList.toggle('open');
        advToggle.classList.toggle('open');
      });
    }

    function showError(msg) {
      errorBox.textContent = msg;
      errorBox.classList.add('show');
      board.style.display = 'none';
    }
    function clearError() {
      errorBox.classList.remove('show');
    }

    function calculate() {
      clearError();
      const startMin = timeToMinutes(startInput.value);
      const endMin = timeToMinutes(endInput.value);
      const breakMin = parseFloat(breakInput.value) || 0;
      const rate = parseFloat(rateInput.value) || 0;
      const threshold = parseFloat(thresholdInput.value) || 8;
      const multiplier = parseFloat(multiplierInput.value) || 1.5;

      if (startMin === null || endMin === null) {
        showError('Please enter both a start time and an end time.');
        return;
      }
      if (breakMin < 0) {
        showError('Break duration cannot be negative.');
        return;
      }

      const worked = computeWorkedMinutes(startMin, endMin, breakMin);

      if (worked === 0 && startMin === endMin) {
        showError('Start and end time are identical — no hours worked.');
        return;
      }

      const { regular, overtime } = splitRegularOvertime(worked, threshold);
      const pay = calcPay(regular, overtime, rate, multiplier);

      document.getElementById('resTotal').innerHTML = `${formatHM(worked)} <small>(${formatDecimal(worked)}h)</small>`;
      document.getElementById('resRegular').innerHTML = `${formatHM(regular)} <small>(${formatDecimal(regular)}h)</small>`;
      document.getElementById('resOvertime').innerHTML = `${formatHM(overtime)} <small>(${formatDecimal(overtime)}h)</small>`;

      const payCell = document.getElementById('resPay');
      if (pay) {
        payCell.innerHTML = formatMoney(pay.totalPay);
        payCell.classList.remove('dim');
      } else {
        payCell.innerHTML = '—';
        payCell.classList.add('dim');
      }

      board.style.display = 'grid';

      // store last result for export
      window.__lastSingleResult = {
        date: new Date().toLocaleDateString(),
        start: startInput.value,
        end: endInput.value,
        breakMin,
        worked, regular, overtime,
        rate, pay: pay ? pay.totalPay : null,
      };
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      calculate();
    });

    document.getElementById('singleClearBtn')?.addEventListener('click', () => {
      form.reset();
      board.style.display = 'none';
      clearError();
    });

    // PDF / CSV export for single result
    document.getElementById('singleExportCsv')?.addEventListener('click', () => {
      if (!window.__lastSingleResult) { calculate(); }
      if (!window.__lastSingleResult) return;
      exportSingleCsv(window.__lastSingleResult);
    });
    document.getElementById('singlePrintBtn')?.addEventListener('click', () => {
      window.print();
    });
  }

  function exportSingleCsv(r) {
    const rows = [
      ['Date', 'Start', 'End', 'Break (min)', 'Total Worked', 'Regular Hours', 'Overtime Hours', 'Hourly Rate', 'Estimated Pay'],
      [r.date, r.start, r.end, r.breakMin, formatDecimal(r.worked), formatDecimal(r.regular), formatDecimal(r.overtime), r.rate || '', r.pay !== null ? r.pay.toFixed(2) : ''],
    ];
    downloadCsv(rows, 'work-hours-timesheet.csv');
  }

  function downloadCsv(rows, filename) {
    const csv = rows.map(row => row.map(cell => {
      const s = String(cell ?? '');
      return s.includes(',') ? `"${s}"` : s;
    }).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /* ==========================================================================
     WEEKLY CALCULATOR
     ========================================================================== */

  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  function initWeeklyCalc() {
    const tbody = document.getElementById('weekTableBody');
    if (!tbody) return;

    const rateInput = document.getElementById('weekHourlyRate');
    const thresholdInput = document.getElementById('weekOtThreshold');
    const multiplierInput = document.getElementById('weekOtMultiplier');
    const weeklyOtToggle = document.getElementById('weeklyOtMode'); // 'daily' or 'weekly'

    // Build rows
    tbody.innerHTML = DAYS.map((day, i) => `
      <tr data-day="${i}">
        <td><strong>${day}</strong></td>
        <td><input type="time" class="w-start" aria-label="${day} start time"></td>
        <td><input type="time" class="w-end" aria-label="${day} end time"></td>
        <td><input type="number" class="w-break" min="0" step="5" placeholder="0" aria-label="${day} break minutes"></td>
        <td class="day-total" data-total>0h 00m</td>
      </tr>
    `).join('');

    const advToggle = document.getElementById('weekAdvToggle');
    const advPanel = document.getElementById('weekAdvPanel');
    if (advToggle && advPanel) {
      advToggle.addEventListener('click', () => {
        advPanel.classList.toggle('open');
        advToggle.classList.toggle('open');
      });
    }

    function recalcRow(row) {
      const start = row.querySelector('.w-start').value;
      const end = row.querySelector('.w-end').value;
      const brk = parseFloat(row.querySelector('.w-break').value) || 0;
      const totalCell = row.querySelector('[data-total]');

      const startMin = timeToMinutes(start);
      const endMin = timeToMinutes(end);

      if (startMin === null || endMin === null) {
        totalCell.textContent = '—';
        return 0;
      }
      const worked = computeWorkedMinutes(startMin, endMin, brk);
      totalCell.textContent = formatHM(worked);
      return worked;
    }

    function recalcAll() {
      const threshold = parseFloat(thresholdInput.value) || 8;
      const multiplier = parseFloat(multiplierInput.value) || 1.5;
      const rate = parseFloat(rateInput.value) || 0;
      const otMode = weeklyOtToggle ? weeklyOtToggle.value : 'daily';

      let totalWorked = 0;
      let totalRegular = 0;
      let totalOvertime = 0;

      const rows = Array.from(tbody.querySelectorAll('tr'));
      rows.forEach((row) => {
        const worked = recalcRow(row);
        totalWorked += worked;
        if (otMode === 'daily') {
          const { regular, overtime } = splitRegularOvertime(worked, threshold);
          totalRegular += regular;
          totalOvertime += overtime;
        }
      });

      if (otMode === 'weekly') {
        const split = splitRegularOvertime(totalWorked, threshold * 7 > 40 ? 40 : threshold * 5);
        totalRegular = split.regular;
        totalOvertime = split.overtime;
      }

      const pay = calcPay(totalRegular, totalOvertime, rate, multiplier);

      document.getElementById('weekTotalHours').textContent = formatHM(totalWorked) + ` (${formatDecimal(totalWorked)}h)`;
      document.getElementById('weekRegularHours').textContent = formatHM(totalRegular) + ` (${formatDecimal(totalRegular)}h)`;
      document.getElementById('weekOvertimeHours').textContent = formatHM(totalOvertime) + ` (${formatDecimal(totalOvertime)}h)`;
      document.getElementById('weekTotalPay').textContent = pay ? formatMoney(pay.totalPay) : '—';

      window.__lastWeekResult = { rows, totalWorked, totalRegular, totalOvertime, pay, rate };

      // autosave
      saveWeekToStorage();
    }

    tbody.addEventListener('input', recalcAll);
    rateInput?.addEventListener('input', recalcAll);
    thresholdInput?.addEventListener('input', recalcAll);
    multiplierInput?.addEventListener('input', recalcAll);
    weeklyOtToggle?.addEventListener('change', recalcAll);

    document.getElementById('weekClearBtn')?.addEventListener('click', () => {
      tbody.querySelectorAll('input').forEach(i => i.value = '');
      recalcAll();
      localStorage.removeItem('payhourcalc_week');
    });

    document.getElementById('weekExportCsv')?.addEventListener('click', () => {
      exportWeekCsv();
    });
    document.getElementById('weekPrintBtn')?.addEventListener('click', () => {
      window.print();
    });

    function saveWeekToStorage() {
      try {
        const data = DAYS.map((_, i) => {
          const row = tbody.querySelector(`tr[data-day="${i}"]`);
          return {
            start: row.querySelector('.w-start').value,
            end: row.querySelector('.w-end').value,
            brk: row.querySelector('.w-break').value,
          };
        });
        localStorage.setItem('payhourcalc_week', JSON.stringify({
          data, rate: rateInput.value, threshold: thresholdInput.value, multiplier: multiplierInput.value,
        }));
      } catch (e) { /* storage unavailable, ignore */ }
    }

    function loadWeekFromStorage() {
      try {
        const raw = localStorage.getItem('payhourcalc_week');
        if (!raw) return;
        const saved = JSON.parse(raw);
        saved.data.forEach((d, i) => {
          const row = tbody.querySelector(`tr[data-day="${i}"]`);
          if (!row) return;
          row.querySelector('.w-start').value = d.start || '';
          row.querySelector('.w-end').value = d.end || '';
          row.querySelector('.w-break').value = d.brk || '';
        });
        if (saved.rate) rateInput.value = saved.rate;
        if (saved.threshold) thresholdInput.value = saved.threshold;
        if (saved.multiplier) multiplierInput.value = saved.multiplier;
      } catch (e) { /* ignore */ }
    }

    loadWeekFromStorage();
    recalcAll();
  }

  function exportWeekCsv() {
    const tbody = document.getElementById('weekTableBody');
    const rows = [['Day', 'Start', 'End', 'Break (min)', 'Hours Worked']];
    DAYS.forEach((day, i) => {
      const row = tbody.querySelector(`tr[data-day="${i}"]`);
      rows.push([
        day,
        row.querySelector('.w-start').value,
        row.querySelector('.w-end').value,
        row.querySelector('.w-break').value || '0',
        row.querySelector('[data-total]').textContent,
      ]);
    });
    const r = window.__lastWeekResult;
    if (r) {
      rows.push([]);
      rows.push(['Total Hours', formatDecimal(r.totalWorked)]);
      rows.push(['Regular Hours', formatDecimal(r.totalRegular)]);
      rows.push(['Overtime Hours', formatDecimal(r.totalOvertime)]);
      if (r.pay) rows.push(['Estimated Pay', r.pay.totalPay.toFixed(2)]);
    }
    downloadCsv(rows, 'weekly-timesheet.csv');
  }

  /* ==========================================================================
     TABS (Single Day / Weekly)
     ========================================================================== */
  function initTabs() {
    const tabs = document.querySelectorAll('.calc-tab');
    const panels = document.querySelectorAll('.calc-panel');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        panels.forEach(p => p.classList.add('hidden'));
        tab.classList.add('active');
        document.getElementById(tab.dataset.target)?.classList.remove('hidden');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTabs();
    initSingleCalc();
    initWeeklyCalc();
  });
})();
