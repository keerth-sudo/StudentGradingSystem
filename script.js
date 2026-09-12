/**
 * Student Grading System
 * Modern interactive web implementation of the academic grading logic.
 */

document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements - Step 1: Setup
  const setupForm = document.getElementById('setup-form');
  const studentNameInput = document.getElementById('student-name');
  const studentNameError = document.getElementById('student-name-error');
  const subjectCountInput = document.getElementById('subject-count');
  const subjectCountError = document.getElementById('subject-count-error');
  const btnSample = document.getElementById('btn-sample');
  const btnResetTop = document.getElementById('btn-reset-top');

  // DOM Elements - Step 2: Marks
  const marksSection = document.getElementById('marks-section');
  const marksForm = document.getElementById('marks-form');
  const subjectsContainer = document.getElementById('subjects-container');
  const subjectsSummaryBadge = document.getElementById('subjects-summary-badge');
  const formAlert = document.getElementById('form-alert');
  const btnClearMarks = document.getElementById('btn-clear-marks');

  // DOM Elements - Step 3: Results
  const resultsSection = document.getElementById('results-section');
  const resStudentDisplay = document.getElementById('res-student-display');
  const resTotalMarks = document.getElementById('res-total-marks');
  const resMaxMarks = document.getElementById('res-max-marks');
  const resTotalFootnote = document.getElementById('res-total-footnote');
  const resPercentage = document.getElementById('res-percentage');
  const percentageBar = document.getElementById('percentage-bar');
  const resGradeBadge = document.getElementById('res-grade-badge');
  const resGradeRemark = document.getElementById('res-grade-remark');
  const breakdownTbody = document.getElementById('breakdown-tbody');
  const btnPrint = document.getElementById('btn-print');
  const toastContainer = document.getElementById('toast-container');

  // Default subject name suggestions for enhanced UX
  const defaultSubjectNames = [
    'Mathematics',
    'Physics',
    'Computer Science',
    'English Literature',
    'Chemistry',
    'Biology',
    'History',
    'Economics',
    'Environmental Science',
    'Statistics',
    'Philosophy',
    'Art & Design',
    'Geography',
    'Psychology',
    'Sociology',
    'Music',
    'Physical Education',
    'Accounting',
    'Business Studies',
    'Political Science'
  ];

  // State
  let currentSubjectCount = 0;

  // --------------------------------------------------------------------------
  // Utility: Toast Notifications
  // --------------------------------------------------------------------------
  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type === 'error' ? 'toast-error' : type === 'success' ? 'toast-success' : ''}`;
    toast.setAttribute('role', 'alert');
    toast.textContent = message;

    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }

  // --------------------------------------------------------------------------
  // Validation Helpers
  // --------------------------------------------------------------------------
  function validateSetupInputs() {
    let isValid = true;
    const nameVal = studentNameInput.value.trim();
    const countVal = parseInt(subjectCountInput.value, 10);

    // Validate Student Name
    if (!nameVal) {
      studentNameInput.classList.add('is-invalid');
      studentNameError.textContent = 'Please enter the student\'s name.';
      isValid = false;
    } else if (nameVal.length < 2) {
      studentNameInput.classList.add('is-invalid');
      studentNameError.textContent = 'Name should be at least 2 characters long.';
      isValid = false;
    } else {
      studentNameInput.classList.remove('is-invalid');
      studentNameInput.classList.add('is-valid');
      studentNameError.textContent = '';
    }

    // Validate Subject Count (1 - 20)
    if (isNaN(countVal) || countVal < 1 || countVal > 20) {
      subjectCountInput.classList.add('is-invalid');
      subjectCountError.textContent = 'Please enter a valid number of subjects between 1 and 20.';
      isValid = false;
    } else {
      subjectCountInput.classList.remove('is-invalid');
      subjectCountInput.classList.add('is-valid');
      subjectCountError.textContent = '';
    }

    return isValid;
  }

  function clearSetupErrors() {
    studentNameInput.classList.remove('is-invalid', 'is-valid');
    subjectCountInput.classList.remove('is-invalid', 'is-valid');
    studentNameError.textContent = '';
    subjectCountError.textContent = '';
  }

  // --------------------------------------------------------------------------
  // Step 1: Generate Subject Inputs
  // --------------------------------------------------------------------------
  function generateSubjectInputs(count, prefilledMarks = []) {
    currentSubjectCount = count;
    subjectsContainer.innerHTML = '';
    subjectsSummaryBadge.textContent = `${count} ${count === 1 ? 'Subject' : 'Subjects'}`;

    for (let i = 1; i <= count; i++) {
      const subjectCard = document.createElement('div');
      subjectCard.className = 'subject-item-card';

      const suggestedName = defaultSubjectNames[i - 1] || `Subject ${i}`;
      const prefillVal = prefilledMarks[i - 1] !== undefined ? prefilledMarks[i - 1] : '';

      subjectCard.innerHTML = `
        <div class="subject-header">
          <label for="mark-input-${i}" class="subject-number">
            ${i}. ${suggestedName}
          </label>
          <span class="subject-badge" id="badge-${i}">Pending</span>
        </div>
        <div class="subject-input-wrapper">
          <input
            type="number"
            id="mark-input-${i}"
            data-subject-index="${i}"
            data-subject-name="${suggestedName}"
            class="subject-input"
            min="0"
            max="100"
            step="1"
            placeholder="0"
            value="${prefillVal}"
            required
            aria-label="Marks for ${suggestedName} out of 100"
            aria-describedby="error-${i}"
          />
          <span class="subject-suffix">/ 100</span>
        </div>
        <div class="subject-error" id="error-${i}" role="alert"></div>
        <div class="subject-bar-bg" aria-hidden="true">
          <div class="subject-bar-fill" id="bar-${i}"></div>
        </div>
      `;

      subjectsContainer.appendChild(subjectCard);

      // Attach dynamic real-time input validation & micro-feedback
      const inputEl = subjectCard.querySelector('.subject-input');
      inputEl.addEventListener('input', () => handleSubjectInput(inputEl, i));
      inputEl.addEventListener('keydown', (e) => handleKeyNavigation(e, i, count));

      if (prefillVal !== '') {
        handleSubjectInput(inputEl, i);
      }
    }

    // Display Step 2 section
    marksSection.classList.remove('hidden');
    formAlert.classList.add('hidden');
    resultsSection.classList.add('hidden');

    // Scroll to marks section smoothly
    marksSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // Focus first subject input
    setTimeout(() => {
      const firstInput = document.getElementById('mark-input-1');
      if (firstInput) firstInput.focus();
    }, 200);
  }

  // Real-time micro-feedback for individual subject input
  function handleSubjectInput(input, index) {
    const errorEl = document.getElementById(`error-${index}`);
    const badgeEl = document.getElementById(`badge-${index}`);
    const barEl = document.getElementById(`bar-${index}`);
    const rawVal = input.value.trim();

    if (rawVal === '') {
      input.classList.remove('is-invalid', 'is-valid');
      errorEl.textContent = '';
      badgeEl.textContent = 'Pending';
      badgeEl.className = 'subject-badge';
      barEl.style.width = '0%';
      return;
    }

    const val = Number(rawVal);
    if (isNaN(val) || val < 0 || val > 100) {
      input.classList.add('is-invalid');
      input.classList.remove('is-valid');
      errorEl.textContent = 'Marks must be between 0 and 100.';
      badgeEl.textContent = 'Invalid';
      badgeEl.className = 'subject-badge fail';
      barEl.style.width = '100%';
      barEl.style.backgroundColor = 'var(--grade-fail)';
    } else {
      input.classList.remove('is-invalid');
      input.classList.add('is-valid');
      errorEl.textContent = '';

      barEl.style.width = `${val}%`;

      if (val >= 35) {
        badgeEl.textContent = val >= 70 ? 'Distinction' : 'Pass';
        badgeEl.className = 'subject-badge pass';
        barEl.style.backgroundColor = val >= 70 ? 'var(--grade-a)' : 'var(--grade-b)';
      } else {
        badgeEl.textContent = 'Below Pass';
        badgeEl.className = 'subject-badge fail';
        barEl.style.backgroundColor = 'var(--grade-fail)';
      }
    }
  }

  // Keyboard navigation between subject inputs
  function handleKeyNavigation(e, currentIndex, totalCount) {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (currentIndex < totalCount) {
        const nextInput = document.getElementById(`mark-input-${currentIndex + 1}`);
        if (nextInput) nextInput.focus();
      } else {
        // Last subject -> trigger calculate
        document.getElementById('btn-calculate').click();
      }
    }
  }

  // --------------------------------------------------------------------------
  // Step 2: Form Submissions & Listeners
  // --------------------------------------------------------------------------
  setupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (validateSetupInputs()) {
      const count = parseInt(subjectCountInput.value, 10);
      generateSubjectInputs(count);
      showToast(`Generated ${count} subjects. Enter marks to continue.`, 'success');
    } else {
      showToast('Please check the student details and try again.', 'error');
    }
  });

  // Real-time removal of error on input
  studentNameInput.addEventListener('input', () => {
    if (studentNameInput.value.trim().length >= 2) {
      studentNameInput.classList.remove('is-invalid');
      studentNameError.textContent = '';
    }
  });

  subjectCountInput.addEventListener('input', () => {
    const val = parseInt(subjectCountInput.value, 10);
    if (!isNaN(val) && val >= 1 && val <= 20) {
      subjectCountInput.classList.remove('is-invalid');
      subjectCountError.textContent = '';
    }
  });

  // --------------------------------------------------------------------------
  // Step 3: Calculation Logic (Exact Java Match)
  // --------------------------------------------------------------------------
  marksForm.addEventListener('submit', (e) => {
    e.preventDefault();
    calculateAndDisplayResults();
  });

  function calculateAndDisplayResults() {
    const inputs = subjectsContainer.querySelectorAll('.subject-input');
    if (inputs.length === 0) {
      showToast('No subjects available to calculate.', 'error');
      return;
    }

    let hasErrors = false;
    let firstInvalidInput = null;
    let total = 0;
    const n = inputs.length;
    const collectedData = [];

    // Validate each subject input
    inputs.forEach((input, idx) => {
      const index = idx + 1;
      const rawVal = input.value.trim();
      const errorEl = document.getElementById(`error-${index}`);

      if (rawVal === '') {
        input.classList.add('is-invalid');
        errorEl.textContent = 'Please enter a mark.';
        hasErrors = true;
        if (!firstInvalidInput) firstInvalidInput = input;
        return;
      }

      const mark = Number(rawVal);
      if (isNaN(mark) || mark < 0 || mark > 100) {
        input.classList.add('is-invalid');
        errorEl.textContent = 'Must be between 0 and 100.';
        hasErrors = true;
        if (!firstInvalidInput) firstInvalidInput = input;
        return;
      }

      total += mark;
      collectedData.push({
        index,
        name: input.getAttribute('data-subject-name') || `Subject ${index}`,
        mark: mark
      });
    });

    if (hasErrors) {
      formAlert.textContent = 'Please correct the highlighted errors before calculating results.';
      formAlert.classList.remove('hidden');
      showToast('Some subject marks are missing or invalid.', 'error');
      if (firstInvalidInput) firstInvalidInput.focus();
      return;
    }

    formAlert.classList.add('hidden');

    // ------------------------------------------------------------------------
    // Grading Algorithm strictly ported from Java program:
    // int overall = n * 100;
    // double k = (double)total / overall;
    // p = k * 100.00;
    // ------------------------------------------------------------------------
    const overall = n * 100;
    const k = total / overall;
    const p = k * 100.0;

    let grade = '';
    let gradeClass = '';
    let remark = '';

    // Logic:
    // if (p > 0 && p <= 100)
    //   if (p < 35) Fail
    //   else if (p >= 35 && p < 50) D
    //   else if (p >= 50 && p < 60) C
    //   else if (p >= 60 && p < 70) B
    //   else A
    // (Handled 0 as Fail gracefully while respecting exact thresholds)
    if (p >= 0 && p <= 100) {
      if (p < 35) {
        grade = 'Fail';
        gradeClass = 'grade-fail';
        remark = 'Needs Improvement. Score is below minimum passing requirement (35%).';
      } else if (p >= 35 && p < 50) {
        grade = 'D';
        gradeClass = 'grade-d';
        remark = 'Passing performance. Adequate understanding shown.';
      } else if (p >= 50 && p < 60) {
        grade = 'C';
        gradeClass = 'grade-c';
        remark = 'Good performance. Consistent academic proficiency.';
      } else if (p >= 60 && p < 70) {
        grade = 'B';
        gradeClass = 'grade-b';
        remark = 'Very good performance. Strong grasp of subject material.';
      } else {
        grade = 'A';
        gradeClass = 'grade-a';
        remark = 'Outstanding achievement! Excellent subject mastery.';
      }
    } else {
      grade = 'Error';
      gradeClass = 'grade-fail';
      remark = 'Invalid percentage computation.';
    }

    // Populate Results UI
    const studentName = studentNameInput.value.trim() || 'Student';
    resStudentDisplay.textContent = studentName;
    resTotalMarks.textContent = total;
    resMaxMarks.textContent = overall;
    resTotalFootnote.textContent = `Scored ${total} out of ${overall} across ${n} subjects`;

    // Percentage to 2 decimal places
    const formattedP = p.toFixed(2);
    resPercentage.textContent = formattedP;

    // Animate percentage bar
    percentageBar.style.width = '0%';
    setTimeout(() => {
      percentageBar.style.width = `${Math.min(100, Math.max(0, p))}%`;
    }, 50);

    // Grade badge & remark
    resGradeBadge.className = `grade-badge ${gradeClass}`;
    resGradeBadge.textContent = grade;
    resGradeRemark.textContent = remark;

    // Highlight active scale chip
    document.querySelectorAll('.scale-chip').forEach(chip => chip.classList.remove('active-scale'));
    if (grade === 'A') document.querySelector('.chip-a')?.classList.add('active-scale');
    else if (grade === 'B') document.querySelector('.chip-b')?.classList.add('active-scale');
    else if (grade === 'C') document.querySelector('.chip-c')?.classList.add('active-scale');
    else if (grade === 'D') document.querySelector('.chip-d')?.classList.add('active-scale');
    else if (grade === 'Fail') document.querySelector('.chip-fail')?.classList.add('active-scale');

    // Build subject-wise breakdown table rows
    if (breakdownTbody) {
      breakdownTbody.innerHTML = '';
      collectedData.forEach(item => {
        const tr = document.createElement('tr');
        const isPass = item.mark >= 35;
        tr.innerHTML = `
          <td>${item.index}</td>
          <td><strong>${item.name}</strong></td>
          <td class="text-right"><strong>${item.mark}</strong></td>
          <td class="text-right">100</td>
          <td class="text-center">
            <span class="table-badge ${isPass ? 'pass' : 'fail'}">
              ${isPass ? 'Pass' : 'Fail'}
            </span>
          </td>
        `;
        breakdownTbody.appendChild(tr);
      });
    }

    // Display Results Section
    if (resultsSection) {
      resultsSection.classList.remove('hidden');
      if (typeof resultsSection.scrollIntoView === 'function') {
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    showToast(`Calculated Grade ${grade} (${formattedP}%) for ${studentName}!`, 'success');
  }

  // --------------------------------------------------------------------------
  // Clear & Reset Actions
  // --------------------------------------------------------------------------
  btnClearMarks.addEventListener('click', () => {
    const inputs = subjectsContainer.querySelectorAll('.subject-input');
    inputs.forEach((input, idx) => {
      input.value = '';
      handleSubjectInput(input, idx + 1);
    });
    formAlert.classList.add('hidden');
    resultsSection.classList.add('hidden');
    showToast('All subject marks cleared.', 'info');
  });

  btnResetTop.addEventListener('click', () => {
    setupForm.reset();
    clearSetupErrors();
    subjectsContainer.innerHTML = '';
    marksSection.classList.add('hidden');
    resultsSection.classList.add('hidden');
    formAlert.classList.add('hidden');
    showToast('Grading system reset to default.', 'info');
    studentNameInput.focus();
  });

  // --------------------------------------------------------------------------
  // Sample Data Generator (1-Click Test)
  // --------------------------------------------------------------------------
  btnSample.addEventListener('click', () => {
    clearSetupErrors();
    studentNameInput.value = 'Emma Watson';
    subjectCountInput.value = 5;
    studentNameInput.classList.add('is-valid');
    subjectCountInput.classList.add('is-valid');

    // Sample scores: 85, 78, 92, 64, 88 (Average: 81.40% -> Grade A)
    const sampleMarks = [85, 78, 92, 64, 88];
    generateSubjectInputs(5, sampleMarks);

    // Auto calculate for instant demonstration
    setTimeout(() => {
      calculateAndDisplayResults();
      showToast('Loaded sample data and calculated results!', 'success');
    }, 250);
  });

  // --------------------------------------------------------------------------
  // Print / Save Report
  // --------------------------------------------------------------------------
  btnPrint.addEventListener('click', () => {
    window.print();
  });

  // Auto-fill sample if ?demo=true or ?sample=true is present in URL
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('demo') === 'true' || urlParams.get('sample') === 'true') {
    setTimeout(() => {
      btnSample.click();
    }, 150);
  }
});
