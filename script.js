// This code runs when the entire HTML page has loaded
document.addEventListener('DOMContentLoaded', () => {

    // --- 1. GET HTML ELEMENTS ---
    const loginPage = document.getElementById('login-page');
    const homePage = document.getElementById('home-page');
    const loginForm = document.getElementById('login-form');
    const welcomeMessage = document.getElementById('welcome-message');
    const recordsList = document.getElementById('records-list');
    const journalForm = document.getElementById('journal-form');
    const avgMoodEl = document.getElementById('avg-mood');
    const avgSleepEl = document.getElementById('avg-sleep');
    const stressValue = document.getElementById('stress-value');
    
    // Buttons
    const logoutBtn = document.getElementById('logout-btn');
    const addRecordBtn = document.getElementById('add-record-btn');
    const addAppointmentBtn = document.getElementById('add-appointment-btn');
    
    // Modals
    const recordModal = document.getElementById('record-modal');
    const appointmentModal = document.getElementById('appointment-modal');
    const recordForm = document.getElementById('record-form');
    const appointmentForm = document.getElementById('appointment-form');
    const cancelButtons = document.querySelectorAll('.cancel-btn');


    // --- 2. GLOBAL VARIABLES ---
    let currentUserKey = null;
    let records = [];
    let journalEntries = [];

    
    // --- 3. CORE FUNCTIONS ---
    function loadData() {
        const storedRecords = localStorage.getItem(`records_${currentUserKey}`);
        records = storedRecords ? JSON.parse(storedRecords) : [];

        const storedJournal = localStorage.getItem(`journal_${currentUserKey}`);
        journalEntries = storedJournal ? JSON.parse(storedJournal) : [];
    }

    function saveData() {
        if (!currentUserKey) return;
        localStorage.setItem(`records_${currentUserKey}`, JSON.stringify(records));
        localStorage.setItem(`journal_${currentUserKey}`, JSON.stringify(journalEntries));
    }
    
    function showHomePage() {
        const userProfile = JSON.parse(localStorage.getItem(`user_${currentUserKey}`));
        welcomeMessage.textContent = `Hello, ${userProfile.name}!!!`;

        loginPage.classList.remove('active');
        homePage.classList.add('active');
        
        loadData();
        renderAll();
    }

    function showLoginPage() {
        currentUserKey = null;
        localStorage.removeItem('currentUserKey');
        homePage.classList.remove('active');
        loginPage.classList.add('active');
    }

    // --- 4. RENDERING FUNCTIONS ---
    function renderAll() {
        renderRecords();
        renderAnalytics();
    }

    function renderRecords() {
        recordsList.innerHTML = ''; 

        if (records.length === 0) {
            recordsList.innerHTML = '<p>No records or appointments yet. Add one to get started!</p>';
            return;
        }

        records.forEach(item => {
            const recordDiv = document.createElement('div');
            recordDiv.className = `record-item ${item.type}`; 

            if (item.type === 'appointment') {
                recordDiv.innerHTML = `<strong>Appointment: ${item.title}</strong><p>Date: ${new Date(item.date).toLocaleString()}</p>`;
            } else {
                recordDiv.innerHTML = `<strong>Record: ${item.title}</strong><p>${item.details}</p>`;
            }
            
            recordsList.appendChild(recordDiv);
        });
    }
    
    function renderAnalytics() {
        if (journalEntries.length === 0) {
            avgMoodEl.textContent = '--';
            avgSleepEl.textContent = '--';
            return;
        }
        
        // Avg Sleep
        let totalSleep = journalEntries.reduce((sum, entry) => sum + parseFloat(entry.sleep), 0);
        const avgSleep = totalSleep / journalEntries.length;
        avgSleepEl.textContent = `${avgSleep.toFixed(1)} hours`;

        // Avg Mood
        const moodCounts = {};
        journalEntries.forEach(entry => {
            moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
        });

        let mostCommonMood = 'None';
        let maxCount = 0;
        for (const mood in moodCounts) {
            if (moodCounts[mood] > maxCount) {
                mostCommonMood = mood;
                maxCount = moodCounts[mood];
            }
        }
        avgMoodEl.textContent = mostCommonMood;
    }

    // --- 5. EVENT LISTENERS ---
    loginForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const name = document.getElementById('name').value;
        const age = document.getElementById('age').value;

        const userKey = name.toLowerCase().replace(/\s/g, '') + '_' + age;
        currentUserKey = userKey;

        const userProfile = { name, age, gender: document.getElementById('gender').value };
        localStorage.setItem(`user_${userKey}`, JSON.stringify(userProfile));
        localStorage.setItem('currentUserKey', userKey);
        showHomePage();
    });

    logoutBtn.addEventListener('click', showLoginPage);

    addRecordBtn.addEventListener('click', () => recordModal.style.display = 'block');
    addAppointmentBtn.addEventListener('click', () => appointmentModal.style.display = 'block');
    
    cancelButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            recordModal.style.display = 'none';
            appointmentModal.style.display = 'none';
        });
    });

    recordForm.addEventListener('submit', (event) => {
        event.preventDefault();
        records.push({
            type: 'record',
            title: document.getElementById('record-title').value,
            details: document.getElementById('record-details').value,
        });
        saveData();
        renderRecords();
        recordForm.reset();
        recordModal.style.display = 'none';
    });

    appointmentForm.addEventListener('submit', (event) => {
        event.preventDefault();
        records.push({
            type: 'appointment',
            title: document.getElementById('appointment-title').value,
            date: document.getElementById('appointment-date').value,
        });
        saveData();
        renderRecords();
        appointmentForm.reset();
        appointmentModal.style.display = 'none';
    });
    
    if(document.getElementById('stress-level')){
      document.getElementById('stress-level').addEventListener('input', (e) => {
          stressValue.textContent = e.target.value;
      });
    }

    journalForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const newEntry = {
            mood: document.querySelector('input[name="mood"]:checked').value,
            sleep: document.getElementById('sleep-hours').value,
            stress: document.getElementById('stress-level').value,
            date: new Date().toISOString()
        };
        journalEntries.push(newEntry);
        saveData();
        renderAnalytics();
        journalForm.reset();
        stressValue.textContent = '5';
        alert('Journal entry saved!');
    });


    // --- 6. INITIALIZATION ---
    const rememberedUserKey = localStorage.getItem('currentUserKey');
    if (rememberedUserKey) {
        currentUserKey = rememberedUserKey;
        showHomePage();
    } else {
        showLoginPage();
    }
});
