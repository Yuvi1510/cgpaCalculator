// ============================================
// NEPAL GRADING SYSTEMS
// ============================================

const GRADE_MAP_NEB = {
    'A+': 4.0,
    'A': 3.6,
    'B+': 3.2,
    'B': 2.8,
    'C+': 2.4,
    'C': 2.0,
    'D+': 1.6,
    'D': 1.2,
    'E': 0.8,
    'F': 0.0
};

const GRADE_MAP_TU = {
    'A': 4.0,
    'A-': 3.7,
    'B+': 3.3,
    'B': 3.0,
    'B-': 2.7,
    'C+': 2.3,
    'C': 2.0,
    'D': 1.0,
    'F': 0.0
};

// ============================================
// PRECISE PERCENTAGE TO GPA MAPPING (NEB Standard)
// Using linear interpolation within each range
// ============================================

// NEB Grade boundaries (percentage ranges with corresponding GPA)
const NEB_GRADE_BOUNDARIES = [
    { minPercent: 90, maxPercent: 100, minGPA: 3.6, maxGPA: 4.0, grade: 'A+' },
    { minPercent: 80, maxPercent: 89, minGPA: 3.2, maxGPA: 3.6, grade: 'A' },
    { minPercent: 70, maxPercent: 79, minGPA: 2.8, maxGPA: 3.2, grade: 'B+' },
    { minPercent: 60, maxPercent: 69, minGPA: 2.4, maxGPA: 2.8, grade: 'B' },
    { minPercent: 50, maxPercent: 59, minGPA: 2.0, maxGPA: 2.4, grade: 'C+' },
    { minPercent: 40, maxPercent: 49, minGPA: 1.6, maxGPA: 2.0, grade: 'C' },
    { minPercent: 35, maxPercent: 39, minGPA: 1.6, maxGPA: 1.6, grade: 'D+' },
    { minPercent: 0, maxPercent: 34, minGPA: 0.0, maxGPA: 1.6, grade: 'F' }
];

// TU Grade boundaries (percentage ranges with corresponding GPA)
const TU_GRADE_BOUNDARIES = [
    { minPercent: 90, maxPercent: 100, minGPA: 3.7, maxGPA: 4.0, grade: 'A' },
    { minPercent: 80, maxPercent: 89, minGPA: 3.3, maxGPA: 3.7, grade: 'A-' },
    { minPercent: 70, maxPercent: 79, minGPA: 3.0, maxGPA: 3.3, grade: 'B+' },
    { minPercent: 60, maxPercent: 69, minGPA: 2.7, maxGPA: 3.0, grade: 'B' },
    { minPercent: 50, maxPercent: 59, minGPA: 2.3, maxGPA: 2.7, grade: 'B-' },
    { minPercent: 40, maxPercent: 49, minGPA: 2.0, maxGPA: 2.3, grade: 'C+' },
    { minPercent: 35, maxPercent: 39, minGPA: 1.6, maxGPA: 2.0, grade: 'C' },
    { minPercent: 0, maxPercent: 34, minGPA: 0.0, maxGPA: 1.6, grade: 'F' }
];

/**
 * PRECISE: Convert percentage to GPA using linear interpolation
 * @param {number} percentage - Score out of 100
 * @param {string} system - 'neb' or 'tu'
 * @returns {number} Precise GPA (0-4.0)
 */
function percentageToGPA(percentage, system = 'neb') {
    if (isNaN(percentage) || percentage < 0) return 0;
    if (percentage > 100) percentage = 100;
    
    const boundaries = system === 'neb' ? NEB_GRADE_BOUNDARIES : TU_GRADE_BOUNDARIES;
    
    for (const boundary of boundaries) {
        if (percentage >= boundary.minPercent && percentage <= boundary.maxPercent) {
            // Linear interpolation formula:
            // GPA = minGPA + (percentage - minPercent) / (maxPercent - minPercent) * (maxGPA - minGPA)
            const percentRange = boundary.maxPercent - boundary.minPercent;
            const gpaRange = boundary.maxGPA - boundary.minGPA;
            
            if (percentRange === 0) return boundary.minGPA;
            
            const gpa = boundary.minGPA + ((percentage - boundary.minPercent) / percentRange) * gpaRange;
            return Math.round(gpa * 100) / 100; // Round to 2 decimal places
        }
    }
    
    return 0;
}

/**
 * PRECISE: Convert GPA to percentage range (min-max)
 * @param {number} gpa - GPA value (0-4.0)
 * @param {string} system - 'neb' or 'tu'
 * @returns {string} Percentage range (e.g., "85.5 - 92.3")
 */
function gpaToPercentageRange(gpa, system = 'neb') {
    if (isNaN(gpa) || gpa < 0) return '—';
    if (gpa > 4.0) gpa = 4.0;
    
    const boundaries = system === 'neb' ? NEB_GRADE_BOUNDARIES : TU_GRADE_BOUNDARIES;
    
    for (const boundary of boundaries) {
        if (gpa >= boundary.minGPA && gpa <= boundary.maxGPA) {
            const percentRange = boundary.maxPercent - boundary.minPercent;
            const gpaRange = boundary.maxGPA - boundary.minGPA;
            
            if (gpaRange === 0) {
                return `${boundary.minPercent}% - ${boundary.maxPercent}%`;
            }
            
            const percentage = boundary.minPercent + ((gpa - boundary.minGPA) / gpaRange) * percentRange;
            
            // Cleaner display format for mobile
            return `<span class="percentage-range-display">${Math.round(percentage)}%</span>
                    <small style="display:block; font-size:0.65rem; opacity:0.7;">range: ${boundary.minPercent}–${boundary.maxPercent}%</small>`;
        }
    }
    
    return '—';
}

/**
 * Get letter grade from percentage
 * @param {number} percentage - Score out of 100
 * @param {string} system - 'neb' or 'tu'
 * @returns {string} Letter grade
 */
function percentageToGrade(percentage, system = 'neb') {
    if (isNaN(percentage) || percentage < 0) return 'F';
    if (percentage > 100) percentage = 100;
    
    const boundaries = system === 'neb' ? NEB_GRADE_BOUNDARIES : TU_GRADE_BOUNDARIES;
    
    for (const boundary of boundaries) {
        if (percentage >= boundary.minPercent && percentage <= boundary.maxPercent) {
            return boundary.grade;
        }
    }
    
    return 'F';
}

// ============================================
// REST OF THE APPLICATION
// ============================================

let currentGradingSystem = 'neb';
let currentGradeMap = GRADE_MAP_NEB;
let currentGradeList = Object.keys(GRADE_MAP_NEB);

let debounceTimer;

// Convert GPA to Letter Grade based on current system
function gpaToLetterGrade(gpa) {
    if (currentGradingSystem === 'neb') {
        if (gpa >= 3.8) return 'A+';
        if (gpa >= 3.4) return 'A';
        if (gpa >= 3.0) return 'B+';
        if (gpa >= 2.6) return 'B';
        if (gpa >= 2.2) return 'C+';
        if (gpa >= 1.8) return 'C';
        if (gpa >= 1.4) return 'D+';
        if (gpa >= 1.0) return 'D';
        if (gpa >= 0.5) return 'E';
        return 'F';
    } else {
        // TU system
        if (gpa >= 3.85) return 'A';
        if (gpa >= 3.5) return 'A-';
        if (gpa >= 3.15) return 'B+';
        if (gpa >= 2.85) return 'B';
        if (gpa >= 2.5) return 'B-';
        if (gpa >= 2.15) return 'C+';
        if (gpa >= 1.85) return 'C';
        if (gpa >= 1.0) return 'D';
        return 'F';
    }
}

// Convert grade to GPA value
function letterGradeToGPA(grade) {
    return currentGradeMap[grade] || 0;
}

// Convert a grade from one system to equivalent in another system
function convertGradeBetweenSystems(grade, fromSystem, toSystem) {
    let gpaValue;
    
    if (fromSystem === 'neb') {
        gpaValue = GRADE_MAP_NEB[grade];
    } else {
        gpaValue = GRADE_MAP_TU[grade];
    }
    
    if (gpaValue === undefined) return toSystem === 'neb' ? 'A' : 'A';
    
    if (toSystem === 'neb') {
        if (gpaValue >= 3.8) return 'A+';
        if (gpaValue >= 3.4) return 'A';
        if (gpaValue >= 3.0) return 'B+';
        if (gpaValue >= 2.6) return 'B';
        if (gpaValue >= 2.2) return 'C+';
        if (gpaValue >= 1.8) return 'C';
        if (gpaValue >= 1.4) return 'D+';
        if (gpaValue >= 1.0) return 'D';
        if (gpaValue >= 0.5) return 'E';
        return 'F';
    } else {
        if (gpaValue >= 3.85) return 'A';
        if (gpaValue >= 3.5) return 'A-';
        if (gpaValue >= 3.15) return 'B+';
        if (gpaValue >= 2.85) return 'B';
        if (gpaValue >= 2.5) return 'B-';
        if (gpaValue >= 2.15) return 'C+';
        if (gpaValue >= 1.85) return 'C';
        if (gpaValue >= 1.0) return 'D';
        return 'F';
    }
}

// Debounced calculation
function debouncedCompute() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
        computeAllCGPA();
    }, 150);
}

// Create subject row
function createSubjectRow(name = '', credit = 3, initialValue = 'A') {
    const row = document.createElement('div');
    row.className = 'subject-row';

    const nameField = document.createElement('div');
    nameField.className = 'field';
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.placeholder = 'Subject name';
    nameInput.value = name;
    nameField.appendChild(nameInput);

    const creditField = document.createElement('div');
    creditField.className = 'field small';
    const creditInput = document.createElement('input');
    creditInput.type = 'number';
    creditInput.step = '0.5';
    creditInput.min = '0.5';
    creditInput.max = '8';
    creditInput.value = credit;
    creditField.appendChild(creditInput);

    const gradeField = document.createElement('div');
    gradeField.className = 'field tiny';
    const gradeInput = document.createElement('input');
    gradeInput.type = 'text';
    gradeInput.placeholder = currentGradingSystem === 'neb' ? 'A+ or 3.2' : 'A or 3.3';
    gradeInput.autocomplete = 'off';
    gradeInput.value = initialValue;
    gradeField.appendChild(gradeInput);

    const errorSpan = document.createElement('span');
    errorSpan.className = 'inline-error';
    errorSpan.style.display = 'none';
    gradeField.appendChild(errorSpan);

    const removeBtn = document.createElement('button');
    removeBtn.innerHTML = '<i class="fas fa-trash"></i>';
    removeBtn.classList.add('remove-btn');

    row.appendChild(nameField);
    row.appendChild(creditField);
    row.appendChild(gradeField);
    row.appendChild(removeBtn);

    function validateAndGetPoint() {
        let val = gradeInput.value.trim();
        let upper = val.toUpperCase();
        
        if (currentGradeMap[upper] !== undefined) {
            errorSpan.style.display = 'none';
            row.classList.remove('error');
            return currentGradeMap[upper];
        }
        
        let num = parseFloat(val);
        if (!isNaN(num) && num >= 0 && num <= 4.0) {
            errorSpan.style.display = 'none';
            row.classList.remove('error');
            return num;
        }
        
        errorSpan.textContent = `Invalid grade (use ${currentGradeList.join(', ')})`;
        errorSpan.style.display = 'block';
        row.classList.add('error');
        return null;
    }
    
    function validateCredit() {
        let credit = parseFloat(creditInput.value);
        if (isNaN(credit) || credit <= 0) {
            creditInput.style.borderColor = '#e11d48';
            return false;
        }
        creditInput.style.borderColor = '';
        return true;
    }

    function autoConvertOnBlur() {
        let val = gradeInput.value.trim();
        let num = parseFloat(val);
        
        if (!isNaN(num) && num >= 0 && num <= 4.0) {
            let convertedGrade = gpaToLetterGrade(num);
            gradeInput.value = convertedGrade;
        } else {
            let upper = val.toUpperCase();
            if (currentGradeMap[upper] !== undefined) {
                gradeInput.value = upper;
            }
        }
        validateAndGetPoint();
        debouncedCompute();
        saveToLocalStorage();
    }

    nameInput.addEventListener('input', () => { debouncedCompute(); saveToLocalStorage(); });
    creditInput.addEventListener('input', () => { validateCredit(); debouncedCompute(); saveToLocalStorage(); });
    gradeInput.addEventListener('blur', autoConvertOnBlur);
    gradeInput.addEventListener('input', () => {
        validateAndGetPoint();
        debouncedCompute();
    });

    removeBtn.addEventListener('click', () => {
        row.remove();
        checkEmptyState();
        debouncedCompute();
        saveToLocalStorage();
    });

    row.creditInput = creditInput;
    row.gradeInput = gradeInput;
    row.validate = validateAndGetPoint;
    
    return row;
}

function refreshSubjectsWithNewSystem() {
    const container = document.getElementById('subjectsContainer');
    const rows = container.querySelectorAll('.subject-row');
    const subjectsData = [];
    
    rows.forEach(row => {
        const nameInput = row.querySelector('.field input[type="text"]');
        const gradeValue = row.gradeInput.value.trim();
        const creditValue = row.creditInput.value;
        
        subjectsData.push({
            name: nameInput ? nameInput.value : '',
            credit: creditValue,
            grade: gradeValue
        });
    });
    
    container.innerHTML = '';
    
    subjectsData.forEach(data => {
        let convertedGrade = data.grade;
        
        const isNEBGrade = GRADE_MAP_NEB[data.grade.toUpperCase()] !== undefined;
        const isTUGrade = GRADE_MAP_TU[data.grade.toUpperCase()] !== undefined;
        
        if (currentGradingSystem === 'neb' && isTUGrade && !isNEBGrade) {
            convertedGrade = convertGradeBetweenSystems(data.grade.toUpperCase(), 'tu', 'neb');
        } else if (currentGradingSystem === 'tu' && isNEBGrade && !isTUGrade) {
            convertedGrade = convertGradeBetweenSystems(data.grade.toUpperCase(), 'neb', 'tu');
        } else if (currentGradingSystem === 'neb' && isNEBGrade) {
            convertedGrade = data.grade.toUpperCase();
        } else if (currentGradingSystem === 'tu' && isTUGrade) {
            convertedGrade = data.grade.toUpperCase();
        } else {
            let num = parseFloat(data.grade);
            if (!isNaN(num) && num >= 0 && num <= 4.0) {
                convertedGrade = gpaToLetterGrade(num);
            } else {
                convertedGrade = currentGradingSystem === 'neb' ? 'A' : 'A';
            }
        }
        
        let cred = parseFloat(data.credit);
        if (isNaN(cred) || cred <= 0) cred = 3;
        
        const row = createSubjectRow(data.name, cred, convertedGrade);
        container.appendChild(row);
    });
    
    checkEmptyState();
    computeAllCGPA();
    saveToLocalStorage();
}

function checkEmptyState() {
    const container = document.getElementById('subjectsContainer');
    const rows = container.querySelectorAll('.subject-row');
    
    if (rows.length === 0) {
        if (!document.getElementById('emptyState')) {
            const emptyDiv = document.createElement('div');
            emptyDiv.className = 'empty-state';
            emptyDiv.id = 'emptyState';
            emptyDiv.innerHTML = `
                <i class="fas fa-folder-open"></i>
                <p>No subjects added yet</p>
                <p style="font-size: 0.8rem; margin-top: 0.5rem;">Click "Add Subject" to start calculating your CGPA 👇</p>
            `;
            container.appendChild(emptyDiv);
        }
    } else {
        const emptyState = document.getElementById('emptyState');
        if (emptyState) emptyState.remove();
    }
}

function computeAllCGPA() {
    const rows = document.querySelectorAll('#subjectsContainer .subject-row');
    let totalCredits = 0;
    let totalGradePoints = 0;
    let hasError = false;

    rows.forEach(row => {
        let credit = parseFloat(row.creditInput.value);
        if (isNaN(credit) || credit <= 0) {
            hasError = true;
            credit = 0;
        }
        
        let gradePoint = null;
        let val = row.gradeInput.value.trim();
        let upper = val.toUpperCase();
        
        if (currentGradeMap[upper] !== undefined) {
            gradePoint = currentGradeMap[upper];
        } else {
            let num = parseFloat(val);
            if (!isNaN(num) && num >= 0 && num <= 4.0) {
                gradePoint = num;
            }
        }
        
        if (gradePoint === null) hasError = true;
        
        totalCredits += credit;
        totalGradePoints += credit * (gradePoint || 0);
    });

    let cgpa = totalCredits > 0 && !hasError ? totalGradePoints / totalCredits : 0;
    cgpa = Math.round(cgpa * 100) / 100;

    document.getElementById('totalCredits').innerText = totalCredits.toFixed(2);
    document.getElementById('totalPoints').innerText = totalGradePoints.toFixed(2);
    
    const cgpaElement = document.getElementById('cgpaDisplay');
    cgpaElement.innerText = cgpa.toFixed(2);
    
    cgpaElement.classList.remove('excellent', 'good', 'warning', 'poor');
    if (cgpa >= 3.6) cgpaElement.classList.add('excellent');
    else if (cgpa >= 3.0) cgpaElement.classList.add('good');
    else if (cgpa >= 2.0) cgpaElement.classList.add('warning');
    else cgpaElement.classList.add('poor');
    
    let classification = '';
    if (totalCredits === 0) classification = '—';
    else if (currentGradingSystem === 'neb') {
        if (cgpa >= 3.6) classification = '🏅 Distinction (Outstanding)';
        else if (cgpa >= 3.2) classification = '🎖️ First Division (Excellent)';
        else if (cgpa >= 2.8) classification = '🥇 First Division (Good)';
        else if (cgpa >= 2.4) classification = '🥈 Second Division';
        else if (cgpa >= 2.0) classification = '📘 Pass Division';
        else classification = '⚠️ Needs Improvement';
    } else {
        if (cgpa >= 3.7) classification = '🏅 Distinction (A/A-)';
        else if (cgpa >= 3.3) classification = '🎖️ First Division (B+)';
        else if (cgpa >= 3.0) classification = '🥇 First Division (B)';
        else if (cgpa >= 2.7) classification = '🥈 Second Division (B-)';
        else if (cgpa >= 2.3) classification = '📘 Pass Division (C+)';
        else if (cgpa >= 2.0) classification = '📘 Pass Division (C)';
        else classification = '⚠️ Needs Improvement';
    }
    
    document.getElementById('classification').innerText = classification;
    
    let percent = (cgpa / 4.0) * 100;
    document.getElementById('progressFill').style.width = Math.min(100, percent) + '%';
}

function switchGradingSystem(system) {
    if (currentGradingSystem === system) return;
    
    currentGradingSystem = system;
    
    if (system === 'neb') {
        currentGradeMap = GRADE_MAP_NEB;
        currentGradeList = Object.keys(GRADE_MAP_NEB);
        document.querySelector('[data-system="neb"]').classList.add('active');
        document.querySelector('[data-system="tu"]').classList.remove('active');
    } else {
        currentGradeMap = GRADE_MAP_TU;
        currentGradeList = Object.keys(GRADE_MAP_TU);
        document.querySelector('[data-system="tu"]').classList.add('active');
        document.querySelector('[data-system="neb"]').classList.remove('active');
    }
    
    const allGradeInputs = document.querySelectorAll('#subjectsContainer .subject-row .field.tiny input');
    allGradeInputs.forEach(input => {
        input.placeholder = currentGradingSystem === 'neb' ? 'A+ or 3.2' : 'A or 3.3';
    });
    
    refreshSubjectsWithNewSystem();
    localStorage.setItem('cgpa_nepal_system', currentGradingSystem);
}

function saveToLocalStorage() {
    const rows = document.querySelectorAll('#subjectsContainer .subject-row');
    const data = [];
    rows.forEach(row => {
        const nameInput = row.querySelector('.field input[type="text"]');
        data.push({
            name: nameInput ? nameInput.value : '',
            credit: row.creditInput.value,
            grade: row.gradeInput.value
        });
    });
    localStorage.setItem('cgpa_nepal_data', JSON.stringify(data));
    localStorage.setItem('cgpa_nepal_system', currentGradingSystem);
    const isDark = document.body.classList.contains('dark');
    localStorage.setItem('cgpa_nepal_dark', isDark);
}

function loadFromStorage() {
    const saved = localStorage.getItem('cgpa_nepal_data');
    const savedSystem = localStorage.getItem('cgpa_nepal_system');
    const container = document.getElementById('subjectsContainer');
    if (!container) return;
    
    if (savedSystem && savedSystem !== currentGradingSystem) {
        if (savedSystem === 'neb') {
            currentGradingSystem = 'neb';
            currentGradeMap = GRADE_MAP_NEB;
            currentGradeList = Object.keys(GRADE_MAP_NEB);
            document.querySelector('[data-system="neb"]').classList.add('active');
            document.querySelector('[data-system="tu"]').classList.remove('active');
        } else if (savedSystem === 'tu') {
            currentGradingSystem = 'tu';
            currentGradeMap = GRADE_MAP_TU;
            currentGradeList = Object.keys(GRADE_MAP_TU);
            document.querySelector('[data-system="tu"]').classList.add('active');
            document.querySelector('[data-system="neb"]').classList.remove('active');
        }
    }
    
    container.innerHTML = '';
    
    if (saved) {
        const subjects = JSON.parse(saved);
        if (subjects.length > 0) {
            subjects.forEach(sub => {
                let cred = parseFloat(sub.credit);
                if (isNaN(cred) || cred <= 0) cred = 3;
                
                let gradeValue = sub.grade;
                let upper = gradeValue.toUpperCase();
                if (currentGradeMap[upper] === undefined) {
                    let num = parseFloat(gradeValue);
                    if (!isNaN(num) && num >= 0 && num <= 4.0) {
                        gradeValue = gpaToLetterGrade(num);
                    } else {
                        gradeValue = currentGradingSystem === 'neb' ? 'A' : 'A';
                    }
                } else {
                    gradeValue = upper;
                }
                
                const row = createSubjectRow(sub.name || '', cred, gradeValue);
                container.appendChild(row);
            });
        } else {
            addDefaults(container);
        }
    } else {
        addDefaults(container);
    }
    
    checkEmptyState();
    computeAllCGPA();
}

function addDefaults(container) {
    const defaults = currentGradingSystem === 'neb' 
        ? [
            { name: 'English', credit: 3, grade: 'B+' },
            { name: 'Mathematics', credit: 4, grade: 'A' },
            { name: 'Computer Science', credit: 3, grade: 'A+' }
        ]
        : [
            { name: 'English', credit: 3, grade: 'B+' },
            { name: 'Mathematics', credit: 4, grade: 'A' },
            { name: 'Computer Science', credit: 3, grade: 'A' }
        ];
    
    defaults.forEach(d => {
        container.appendChild(createSubjectRow(d.name, d.credit, d.grade));
    });
}

// GPA Tab Functions with PRECISE calculations
function initGPATab() {
    const percentageInput = document.getElementById('percentageInput');
    const gpaInput = document.getElementById('gpaInput');
    const gradeSelect = document.getElementById('gradeSelect');

    // Update percentage to GPA display
if (percentageInput) {
    percentageInput.addEventListener('input', function() {
        const val = parseFloat(this.value);
        if (!isNaN(val) && val >= 0 && val <= 100) {
            const preciseGPA = percentageToGPA(val, currentGradingSystem);
            const grade = percentageToGrade(val, currentGradingSystem);
            // Clean display - show GPA with 3 decimals for precision
            document.getElementById('gpaFromPercentage').innerHTML = preciseGPA.toFixed(3);
            document.getElementById('gradeFromPercentage').innerHTML = grade;
        } else {
            document.getElementById('gpaFromPercentage').innerHTML = '—';
            document.getElementById('gradeFromPercentage').innerHTML = '—';
        }
    });
}

    // Update GPA to percentage range with precise calculation - CLEANER DISPLAY
if (gpaInput) {
    gpaInput.addEventListener('input', function() {
        const val = parseFloat(this.value);
        if (!isNaN(val) && val >= 0 && val <= 4.0) {
            const percentageRange = gpaToPercentageRange(val, currentGradingSystem);
            const grade = gpaToLetterGrade(val);
            // Clean display without extra text
            document.getElementById('percentageFromGPA').innerHTML = percentageRange;
            document.getElementById('gradeFromGPA').innerHTML = grade;
        } else {
            document.getElementById('percentageFromGPA').innerHTML = '—';
            document.getElementById('gradeFromGPA').innerHTML = '—';
        }
    });
}

    // Update grade dropdown options based on current system
    function updateGradeOptions() {
        if (!gradeSelect) return;
        gradeSelect.innerHTML = '<option value="">Select Grade</option>';
        currentGradeList.forEach(grade => {
            const opt = document.createElement('option');
            opt.value = grade;
            let description = '';
            const gpaValue = currentGradeMap[grade];
            if (currentGradingSystem === 'neb') {
                if (grade === 'A+') description = ` (Outstanding, GPA: ${gpaValue})`;
                else if (grade === 'A') description = ` (Excellent, GPA: ${gpaValue})`;
                else if (grade === 'B+') description = ` (Very Good, GPA: ${gpaValue})`;
                else if (grade === 'B') description = ` (Good, GPA: ${gpaValue})`;
                else if (grade === 'C+') description = ` (Satisfactory, GPA: ${gpaValue})`;
                else if (grade === 'C') description = ` (Acceptable, GPA: ${gpaValue})`;
                else if (grade === 'D+') description = ` (Basic, GPA: ${gpaValue})`;
                else if (grade === 'D') description = ` (Below Average, GPA: ${gpaValue})`;
                else if (grade === 'E') description = ` (Insufficient, GPA: ${gpaValue})`;
                else if (grade === 'F') description = ` (Fail, GPA: ${gpaValue})`;
            } else {
                if (grade === 'A') description = ` (Outstanding, GPA: ${gpaValue})`;
                else if (grade === 'A-') description = ` (Excellent, GPA: ${gpaValue})`;
                else if (grade === 'B+') description = ` (Very Good, GPA: ${gpaValue})`;
                else if (grade === 'B') description = ` (Good, GPA: ${gpaValue})`;
                else if (grade === 'B-') description = ` (Fair, GPA: ${gpaValue})`;
                else if (grade === 'C+') description = ` (Fair, GPA: ${gpaValue})`;
                else if (grade === 'C') description = ` (Pass, GPA: ${gpaValue})`;
                else if (grade === 'D') description = ` (Poor, GPA: ${gpaValue})`;
                else if (grade === 'F') description = ` (Fail, GPA: ${gpaValue})`;
            }
            opt.textContent = grade + description;
            gradeSelect.appendChild(opt);
        });
    }
    
    updateGradeOptions();
    
    // Update grade selection display
if (gradeSelect) {
    gradeSelect.addEventListener('change', function() {
        const grade = this.value;
        if (grade && currentGradeMap[grade]) {
            const gpa = currentGradeMap[grade];
            const percentageRange = gpaToPercentageRange(gpa, currentGradingSystem);
            // Clean display
            document.getElementById('gpaFromGrade').innerHTML = gpa.toFixed(2);
            document.getElementById('percentageFromGrade').innerHTML = percentageRange;
        } else {
            document.getElementById('gpaFromGrade').innerHTML = '—';
            document.getElementById('percentageFromGrade').innerHTML = '—';
        }
    });
}
}

// Tab Switching
function initTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');
            tabBtns.forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(tabId).classList.add('active');
            if (tabId === 'cgpa-tab') computeAllCGPA();
        });
    });
}

// Dark Mode
function initDarkMode() {
    const darkSaved = localStorage.getItem('cgpa_nepal_dark');
    const btn = document.getElementById('darkBtn');
    if (darkSaved === 'true') {
        document.body.classList.add('dark');
        if (btn) btn.innerHTML = '<i class="fas fa-sun"></i> Light';
    }
    if (btn) {
        btn.addEventListener('click', () => {
            document.body.classList.toggle('dark');
            const isDark = document.body.classList.contains('dark');
            btn.innerHTML = isDark ? '<i class="fas fa-sun"></i> Light' : '<i class="fas fa-moon"></i> Dark';
            localStorage.setItem('cgpa_nepal_dark', isDark);
        });
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initTabs();
    initDarkMode();
    initGPATab();
    
    document.querySelectorAll('.toggle-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const system = btn.getAttribute('data-system');
            switchGradingSystem(system);
            initGPATab(); // Refresh GPA tab with new system
        });
    });
    
    const addBtn = document.getElementById('addSubjectBtn');
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            const container = document.getElementById('subjectsContainer');
            const emptyState = document.getElementById('emptyState');
            if (emptyState) emptyState.remove();
            container.appendChild(createSubjectRow('', 3, currentGradingSystem === 'neb' ? 'A' : 'A'));
            computeAllCGPA();
            saveToLocalStorage();
        });
    }
    
    loadFromStorage();
});