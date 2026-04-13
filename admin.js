// ================================================
// ADMIN PANEL JAVASCRIPT - Complete & Organized
// ================================================

// ====================== TAB SWITCHING SYSTEM ======================
// Yeh function har nav link par click karne par sirf usi tab ko kholta hai
function switchTab(tabId) {
    // Step 1: Sabhi tabs ko hide kar do
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });

    // Step 2: Sirf selected tab ko show kar do
    const activeTab = document.getElementById('tab-' + tabId);
    if (activeTab) {
        activeTab.classList.add('active');
    }

    // Step 3: Breadcrumb title update kar do
    const titles = {
        dashboard: 'Dashboard Overview',
        profile: 'TPO Master Profile',
        'home-cms': 'Home Content (CMS)',
        students: 'Student Database',
        coordinators: 'Manage Coordinators',
        recruiters: 'Recruiter Management',
        results: 'Result Processing',
        jobs: 'Job Notifications',
        export: 'Export Master Data'
    };
    document.getElementById('tab-title').innerText = titles[tabId] || 'Dashboard Overview';

    // Step 4: Sidebar mein active link highlight kar do
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('onclick') && link.getAttribute('onclick').includes(tabId)) {
            link.classList.add('active');
        }
    });

    // Step 5: Tab ke hisaab se data refresh karo
    if (tabId === 'dashboard') loadAnalytics();
    if (tabId === 'students') renderStudents();
    if (tabId === 'coordinators') renderCoordinators();
    if (tabId === 'recruiters') renderRecruiters();
}

// ====================== DASHBOARD ANALYTICS ======================
// ====================== DASHBOARD ANALYTICS ======================
// Yeh pura section Dashboard ke liye hai

let branchChart, pieChart, lineChart;

// ====================== MAIN FUNCTION - REAL-TIME DATA LOAD ======================
function loadAnalytics() {
    // LocalStorage se data le rahe hain
    const students = JSON.parse(localStorage.getItem('tp_students_data')) || [];
    const results = JSON.parse(localStorage.getItem('tp_results_data')) || [];

    // Student + Result data ko merge kar rahe hain
    const merged = mergeStudentResults(students, results);

    // Sab update kar rahe hain
    updateCards(merged);
    renderMainTable(merged);
    renderSummaryTables(merged);
    populateFilters(merged);
    drawCharts(merged);
}

// ====================== 1. MERGE STUDENT & RESULT DATA ======================
function mergeStudentResults(students, results) {
    return students.map(student => {
        const result = results.find(r => 
            r.name && r.name.toLowerCase() === student.name.toLowerCase()
        ) || {};

        return {
            ...student,
            company: result.company || "—",
            ctc: result.ctc || "—",
            status: result.status || "Pending",
            year: result.year || "2026"
        };
    });
}

// ====================== 2. OVERVIEW CARDS UPDATE ======================
function updateCards(data) {
    const placed = data.filter(s => s.status === "Selected").length;
    const companies = new Set(data.map(s => s.company).filter(c => c !== "—")).size;

    document.getElementById('totalStudents').textContent = data.length;
    document.getElementById('totalPlaced').textContent = placed;
    document.getElementById('totalUnplaced').textContent = data.length - placed;
    document.getElementById('totalCompanies').textContent = companies;
}

// ====================== 3. MAIN ANALYTICS TABLE ======================
function renderMainTable(data) {
    const tbody = document.getElementById('mainAnalyticsTable');
    if (!tbody) return;

    tbody.innerHTML = data.map(row => `
        <tr>
            <td><b>${row.name}</b></td>
            <td>${row.branch || '-'}</td>
            <td>${row.batch || '-'}</td>
            <td>${row.year}</td>
            <td>${row.company}</td>
            <td>${row.ctc}</td>
            <td>
                <span class="status-pill ${row.status === 'Selected' ? 'pill-selected' : 'pill-pending'}">
                    ${row.status}
                </span>
            </td>
        </tr>
    `).join('');
}

// ====================== 4. SUMMARY TABLES (Branch, Company, Batch) ======================
function renderSummaryTables(data) {
    // Branch Table
    const branchData = generateBranchData(data);
    let html = `<thead><tr><th>Branch</th><th>Students</th><th>Placed</th><th>%</th></tr></thead><tbody>`;
    branchData.forEach(b => {
        html += `<tr><td>${b.branch}</td><td>${b.total}</td><td>${b.placed}</td><td>${b.percentage}</td></tr>`;
    });
    html += `</tbody>`;
    document.getElementById('branchTable').innerHTML = html;

    // Company Table
    const companyData = generateCompanyData(data);
    html = `<thead><tr><th>Company</th><th>Hired</th></tr></thead><tbody>`;
    companyData.forEach(c => {
        html += `<tr><td>${c.company}</td><td>${c.hired} Students</td></tr>`;
    });
    html += `</tbody>`;
    document.getElementById('companyTable').innerHTML = html;

    // Batch Table
    const batchData = generateBatchData(data);
    html = `<thead><tr><th>Batch</th><th>Students</th><th>Placed</th></tr></thead><tbody>`;
    batchData.forEach(b => {
        html += `<tr><td>${b.batch}</td><td>${b.total}</td><td>${b.placed}</td></tr>`;
    });
    html += `</tbody>`;
    document.getElementById('batchTable').innerHTML = html;
}

// Helper Functions for Summary
function generateBranchData(data) {
    const map = {};
    data.forEach(s => {
        if (!map[s.branch]) map[s.branch] = { total: 0, placed: 0 };
        map[s.branch].total++;
        if (s.status === "Selected") map[s.branch].placed++;
    });
    return Object.keys(map).map(branch => ({
        branch,
        total: map[branch].total,
        placed: map[branch].placed,
        percentage: map[branch].total ? ((map[branch].placed / map[branch].total) * 100).toFixed(1) + '%' : '0%'
    }));
}

function generateCompanyData(data) {
    const map = {};
    data.forEach(s => {
        if (s.company === "—") return;
        map[s.company] = (map[s.company] || 0) + 1;
    });
    return Object.keys(map).map(company => ({ 
        company, 
        hired: map[company] 
    }));
}

function generateBatchData(data) {
    const map = {};
    data.forEach(s => {
        if (!map[s.batch]) map[s.batch] = { total: 0, placed: 0 };
        map[s.batch].total++;
        if (s.status === "Selected") map[s.batch].placed++;
    });
    return Object.keys(map).map(batch => ({
        batch,
        total: map[batch].total,
        placed: map[batch].placed
    }));
}

// ====================== 5. FILTER DROPDOWNS ======================
function populateFilters(data) {
    const branches = [...new Set(data.map(s => s.branch).filter(Boolean))];
    const batches = [...new Set(data.map(s => s.batch).filter(Boolean))];
    const companies = [...new Set(data.map(s => s.company).filter(c => c !== "—"))];

    document.getElementById('filterBranch').innerHTML = 
        '<option value="">All Branches</option>' + 
        branches.map(b => `<option value="${b}">${b}</option>`).join('');

    document.getElementById('filterBatch').innerHTML = 
        '<option value="">All Batches</option>' + 
        batches.map(b => `<option value="${b}">${b}</option>`).join('');

    document.getElementById('filterCompany').innerHTML = 
        '<option value="">All Companies</option>' + 
        companies.map(c => `<option value="${c}">${c}</option>`).join('');
}

// ====================== 6. CHARTS (Real Working) ======================
function drawCharts(data) {
    const placed = data.filter(s => s.status === "Selected").length;
    const unplaced = data.length - placed;
    const branchData = generateBranchData(data);

    // Purane charts destroy kar do (memory leak se bachne ke liye)
    if (branchChart) branchChart.destroy();
    if (pieChart) pieChart.destroy();
    if (lineChart) lineChart.destroy();

    // Branch Bar Chart
    branchChart = new Chart(document.getElementById('branchChart'), {
        type: 'bar',
        data: {
            labels: branchData.map(b => b.branch),
            datasets: [{
                label: 'Placed Students',
                data: branchData.map(b => b.placed),
                backgroundColor: '#10b981'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } }
        }
    });

    // Pie Chart
    pieChart = new Chart(document.getElementById('pieChart'), {
        type: 'pie',
        data: {
            labels: ['Placed', 'Unplaced'],
            datasets: [{
                data: [placed, unplaced],
                backgroundColor: ['#10b981', '#ef4444']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });

    // Line Chart
    lineChart = new Chart(document.getElementById('lineChart'), {
        type: 'line',
        data: {
            labels: ['2024', '2025', '2026'],
            datasets: [{
                label: 'Students Placed',
                data: [45, 98, placed],
                borderColor: '#0A66C2',
                tension: 0.4,
                borderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

// ====================== FILTER & EXPORT ======================
function applyFilters() { loadAnalytics(); }
function resetFilters() { loadAnalytics(); }

function exportData() {
    const students = JSON.parse(localStorage.getItem('tp_students_data')) || [];
    const results = JSON.parse(localStorage.getItem('tp_results_data')) || [];
    const merged = mergeStudentResults(students, results);

    const ws = XLSX.utils.json_to_sheet(merged);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Placement_Report");
    XLSX.writeFile(wb, "TPO_Placement_Report.xlsx");
}
// ====================== OTHER TABS PLACEHOLDER ======================
function renderStudents() { console.log("Student Database Tab Loaded"); }
function renderCoordinators() { console.log("Coordinators Tab Loaded"); }
function renderRecruiters() { console.log("Recruiters Tab Loaded"); }

// Logout Function
function logout() {
    if (confirm("Are you sure you want to logout?")) {
        localStorage.removeItem('adminSession');
        window.location.href = "index.html";
    }
}

// ====================== INITIAL LOAD ======================
window.onload = () => {
    switchTab('dashboard');   // Default Dashboard open hoga
    loadAnalytics();          // Dashboard data load hoga
};
// ====================== TPO Profile Master Controller ======================

// Database Keys (Constants)
const DB_KEYS = {
    PROFILE: 'tpo_master_profile',
    PHOTO: 'tpo_profile_photo'
};

// --- 1. Load Data on Page Start ---
document.addEventListener('DOMContentLoaded', () => {
    loadTPOProfile();
});

function loadTPOProfile() {
    const savedData = localStorage.getItem(DB_KEYS.PROFILE);
    const savedPhoto = localStorage.getItem(DB_KEYS.PHOTO);

    if (savedData) {
        const data = JSON.parse(savedData);
        
        // Fill Form Fields
        document.getElementById('prof-name').value = data.name || "";
        document.getElementById('prof-email').value = data.email || "";
        document.getElementById('prof-designation').value = data.designation || "";
        document.getElementById('prof-mobile').value = data.mobile || "";
        document.getElementById('prof-qualification').value = data.qualification || "";
        document.getElementById('prof-experience').value = data.experience || "";
        document.getElementById('prof-linkedin').value = data.linkedin || "";

        // Update UI Elements (Header & Top Bar)
        updateProfileHeader(data.name, data.designation, data.email);
        updateTopBarProfile(data.name);
    }

    if (savedPhoto) {
        document.getElementById('prof-preview-img').src = savedPhoto;
        const topPhoto = document.getElementById('top-admin-photo');
        if (topPhoto) topPhoto.src = savedPhoto;
    }
}

// --- 2. Save TPO Profile ---
function saveTPOProfile() {
    // Get values
    const name = document.getElementById('prof-name').value.trim();
    const email = document.getElementById('prof-email').value.trim();
    const designation = document.getElementById('prof-designation').value.trim();
    const mobile = document.getElementById('prof-mobile').value.trim();
    const qualification = document.getElementById('prof-qualification').value.trim();
    const experience = document.getElementById('prof-experience').value.trim();
    const linkedin = document.getElementById('prof-linkedin').value.trim();

    const newPass = document.getElementById('prof-new-pass').value;
    const confirmPass = document.getElementById('prof-confirm-pass').value;

    // --- Strict Validation ---
    if (!name) { alert("❌ Full Name is mandatory!"); return; }
    if (!email) { alert("❌ User ID (Email) is mandatory!"); return; }
    
    // Email format check
    const emailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailReg.test(email)) {
        alert("❌ Please enter a valid email address!");
        return;
    }

    // Password Logic
    if (newPass) {
        if (newPass.length < 8) {
            alert("⚠️ Password must be at least 8 characters long!");
            return;
        }
        if (newPass !== confirmPass) {
            alert("❌ New Password and Confirm Password do not match!");
            return;
        }
    }

    // --- Data Object ---
    const profileData = {
        name: name,
        email: email,
        designation: designation || "Training & Placement Officer",
        mobile: mobile,
        qualification: qualification,
        experience: experience,
        linkedin: linkedin,
        lastUpdated: new Date().toLocaleString()
    };

    // Save to LocalStorage
    localStorage.setItem(DB_KEYS.PROFILE, JSON.stringify(profileData));

    // --- Live UI Update ---
    updateProfileHeader(name, profileData.designation, email);
    updateTopBarProfile(name);

    // Clear password fields
    document.getElementById('prof-new-pass').value = '';
    document.getElementById('prof-confirm-pass').value = '';

    alert("✅ Profile Updated Successfully!\nUser ID: " + email);
}

// --- 3. Profile Image Preview & Save ---
function previewProfileImage(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const base64Image = e.target.result;
            
            // Update UI
            document.getElementById('prof-preview-img').src = base64Image;
            const topPhoto = document.getElementById('top-admin-photo');
            if (topPhoto) topPhoto.src = base64Image;

            // Save to LocalStorage
            localStorage.setItem(DB_KEYS.PHOTO, base64Image);
        };
        reader.readAsDataURL(input.files[0]);
    }
}

// --- 4. Helper UI Functions ---
function updateProfileHeader(name, designation, email) {
    if (name) document.getElementById('display-prof-name').textContent = name;
    if (designation) document.getElementById('display-prof-designation').textContent = designation;
    if (email) document.getElementById('display-prof-email').textContent = email;
}

function updateTopBarProfile(name) {
    const topName = document.getElementById('top-admin-name');
    if (topName && name) topName.textContent = name;
}

// --- 5. Forgot Password Simulation ---
function forgotPassword() {
    const email = document.getElementById('prof-email').value.trim();
    if (!email) {
        alert("ℹ️ Please enter your User ID (Email) first.");
        return;
    }
    alert(`📧 Reset link sent successfully to:\n${email}\n\nCheck your inbox for further instructions.`);
}

/* --- T&P MASTER CMS ENGINE --- */
/* ======================================================
   T&P MASTER CMS ENGINE (BUG FREE & AUTO-FILL)
   ====================================================== */

const CMS_DB_KEY = "cmsMasterData";

// Default Database Structure
let cmsData = JSON.parse(localStorage.getItem(CMS_DB_KEY)) || {
    hero: { h: "", s: "", bg: "" },
    stats: { placed: "", comp: "", high: "", avg: "" },
    leadership: { pName: "", pMsg: "", pPhoto: "", tName: "", tMsg: "", tPhoto: "" },
    placed: [], team: [], recruiter: [], gallery: []
};

let currentEditIdx = -1;
let currentType = "";
let tempImages = {}; 

// --- NAYA FUNCTION: PAGE LOAD HOTE HI DATA AUTO-FILL KARNE KE LIYE ---
function populateCMSFields() {
    // Hero Section
    document.getElementById('cms-hero-h').value = cmsData.hero.h || "";
    document.getElementById('cms-hero-s').value = cmsData.hero.s || "";
    if(cmsData.hero.bg) document.getElementById('preview-heroBg').innerHTML = `<img src="${cmsData.hero.bg}" style="max-width:100px; border-radius:5px; margin-top:10px; border:1px solid #ccc;">`;

    // Stats Section
    document.getElementById('cms-s-placed').value = cmsData.stats.placed || "";
    document.getElementById('cms-s-comp').value = cmsData.stats.comp || "";
    document.getElementById('cms-s-high').value = cmsData.stats.high || "";
    document.getElementById('cms-s-avg').value = cmsData.stats.avg || "";

    // Leadership - Principal
    document.getElementById('cms-p-name').value = cmsData.leadership.pName || "";
    document.getElementById('cms-p-msg').value = cmsData.leadership.pMsg || "";
    if(cmsData.leadership.pPhoto) document.getElementById('preview-pPhoto').innerHTML = `<img src="${cmsData.leadership.pPhoto}" style="max-width:100px; border-radius:5px; margin-top:10px; border:1px solid #ccc;">`;

    // Leadership - TPO
    document.getElementById('cms-t-name').value = cmsData.leadership.tName || "";
    document.getElementById('cms-t-msg').value = cmsData.leadership.tMsg || "";
    if(cmsData.leadership.tPhoto) document.getElementById('preview-tPhoto').innerHTML = `<img src="${cmsData.leadership.tPhoto}" style="max-width:100px; border-radius:5px; margin-top:10px; border:1px solid #ccc;">`;
}

// --- 1. SECTIONS 1, 2, 3 (Hero, Stats, Leadership) SAVE LOGIC ---
function saveSection(sectionType) {
    if (sectionType === 'hero') {
        cmsData.hero.h = document.getElementById('cms-hero-h').value;
        cmsData.hero.s = document.getElementById('cms-hero-s').value;
        if(tempImages['heroBg']) cmsData.hero.bg = tempImages['heroBg'];
    } 
    else if (sectionType === 'stats') {
        cmsData.stats.placed = document.getElementById('cms-s-placed').value;
        cmsData.stats.comp = document.getElementById('cms-s-comp').value;
        cmsData.stats.high = document.getElementById('cms-s-high').value;
        cmsData.stats.avg = document.getElementById('cms-s-avg').value;
    }
    else if (sectionType === 'leadership') {
        // Principal Data Save
        cmsData.leadership.pName = document.getElementById('cms-p-name').value;
        cmsData.leadership.pMsg = document.getElementById('cms-p-msg').value;
        if(tempImages['pPhoto']) cmsData.leadership.pPhoto = tempImages['pPhoto'];
        
        // TPO Data Save
        cmsData.leadership.tName = document.getElementById('cms-t-name').value;
        cmsData.leadership.tMsg = document.getElementById('cms-t-msg').value;
        if(tempImages['tPhoto']) cmsData.leadership.tPhoto = tempImages['tPhoto'];
    }

    tempImages = {}; // Photo save hone ke baad memory clean kar do
    localStorage.setItem(CMS_DB_KEY, JSON.stringify(cmsData));
    alert(`✅ ${sectionType.toUpperCase()} Section Saved Successfully!`);
}

function editSection(sectionType) {
    alert(`📝 Please make changes directly in the input boxes and click Save.`);
}

function deleteSection(sectionType) {
    if(confirm(`Are you sure you want to clear the ${sectionType} section?`)) {
        if(sectionType === 'hero') cmsData.hero = { h: "", s: "", bg: "" };
        if(sectionType === 'stats') cmsData.stats = { placed: "", comp: "", high: "", avg: "" };
        if(sectionType === 'leadership') cmsData.leadership = { pName: "", pMsg: "", pPhoto: "", tName: "", tMsg: "", tPhoto: "" };
        
        localStorage.setItem(CMS_DB_KEY, JSON.stringify(cmsData));
        populateCMSFields(); // Data gayab hote hi form bhi khali ho jayega
        alert(`🗑️ ${sectionType.toUpperCase()} Data Cleared.`);
    }
}

// --- Image Handler ---
function cmsFileHandler(type, input) {
    if (input.files && input.files[0]) {
        let reader = new FileReader();
        reader.onload = function(e) {
            tempImages[type] = e.target.result; 
            let preview = document.getElementById(`preview-${type}`);
            if (preview) {
                preview.innerHTML = `<img src="${tempImages[type]}" style="max-width:100px; max-height:100px; border-radius:5px; margin-top:10px; border:1px solid #ccc;">`;
            }
        };
        reader.readAsDataURL(input.files[0]);
    }
}

// --- 2. MODAL LOGIC FOR SECTIONS 4, 5, 6, 7 ---
function openCMSModal(type, idx = -1) {
    currentType = type;
    currentEditIdx = idx;
    tempImages['modal'] = ""; 
    
    const modal = document.getElementById('cmsMasterModal');
    const body = document.getElementById('modal-body');
    const title = document.getElementById('modal-title');
    
    modal.style.display = 'flex';

    if (type === 'placed') {
        title.innerText = idx === -1 ? "New Student Entry" : "Edit Student";
        const d = idx === -1 ? {n:'', b:'', c:'', p:''} : cmsData.placed[idx];
        body.innerHTML = `
            <div class="cms-input-group"><label>Photo</label><input type="file" accept="image/*" id="f-img"></div>
            <div class="cms-input-group"><label>Name</label><input type="text" id="f-name" value="${d.n}"></div>
            <div class="cms-input-group"><label>Branch & Batch</label><input type="text" id="f-branch" value="${d.b}"></div>
            <div class="cms-input-group"><label>Company</label><input type="text" id="f-comp" value="${d.c}"></div>
            <div class="cms-input-group"><label>Package (LPA)</label><input type="text" id="f-pkg" value="${d.p}"></div>`;
    } 
    else if (type === 'team') {
        title.innerText = idx === -1 ? "New Team Member" : "Edit Member";
        const d = idx === -1 ? {n:'', r:'', m:''} : cmsData.team[idx];
        body.innerHTML = `
            <div class="cms-input-group"><label>Photo</label><input type="file" accept="image/*" id="f-img"></div>
            <div class="cms-input-group"><label>Name</label><input type="text" id="f-name" value="${d.n}"></div>
            <div class="cms-input-group"><label>Role</label><input type="text" id="f-role" value="${d.r}"></div>
            <div class="cms-input-group"><label>Contact</label><input type="text" id="f-mob" value="${d.m}"></div>`;
    } 
    else if (type === 'recruiter') {
        title.innerText = idx === -1 ? "Add Recruiter Logo" : "Edit Recruiter";
        const d = idx === -1 ? {n:''} : cmsData.recruiter[idx];
        body.innerHTML = `
            <div class="cms-input-group"><label>Company Logo</label><input type="file" accept="image/*" id="f-img"></div>
            <div class="cms-input-group"><label>Company Name</label><input type="text" id="f-name" value="${d.n}"></div>`;
    } 
    else if (type === 'gallery') {
        title.innerText = idx === -1 ? "Add Gallery Photo" : "Edit Photo";
        const d = idx === -1 ? {c:''} : cmsData.gallery[idx];
        body.innerHTML = `
            <div class="cms-input-group"><label>Event Photo</label><input type="file" accept="image/*" id="f-img"></div>
            <div class="cms-input-group"><label>Caption</label><input type="text" id="f-caption" value="${d.c}"></div>`;
    }

    const fileInput = document.getElementById('f-img');
    if(fileInput) {
        fileInput.onchange = function(e) {
            const reader = new FileReader();
            reader.onload = (ev) => { tempImages['modal'] = ev.target.result; };
            reader.readAsDataURL(e.target.files[0]);
        };
    }
}

function closeCMSModal() { 
    document.getElementById('cmsMasterModal').style.display = 'none'; 
}

// Save Modal Data
document.getElementById('modal-save-btn').onclick = function() {
    let entry = {};
    if (currentType === 'placed') {
        entry = { n: document.getElementById('f-name').value, b: document.getElementById('f-branch').value, c: document.getElementById('f-comp').value, p: document.getElementById('f-pkg').value, img: tempImages['modal'] || (currentEditIdx !== -1 ? cmsData.placed[currentEditIdx].img : "https://ui-avatars.com/api/?name=Student") };
    } else if (currentType === 'team') {
        entry = { n: document.getElementById('f-name').value, r: document.getElementById('f-role').value, m: document.getElementById('f-mob').value, img: tempImages['modal'] || (currentEditIdx !== -1 ? cmsData.team[currentEditIdx].img : "https://ui-avatars.com/api/?name=Admin") };
    } else if (currentType === 'recruiter') {
        entry = { n: document.getElementById('f-name').value, img: tempImages['modal'] || (currentEditIdx !== -1 ? cmsData.recruiter[currentEditIdx].img : "") };
    } else if (currentType === 'gallery') {
        entry = { c: document.getElementById('f-caption').value, img: tempImages['modal'] || (currentEditIdx !== -1 ? cmsData.gallery[currentEditIdx].img : "") };
    }

    if (currentEditIdx === -1) cmsData[currentType].push(entry);
    else cmsData[currentType][currentEditIdx] = entry;

    localStorage.setItem(CMS_DB_KEY, JSON.stringify(cmsData));
    renderCMSLists();
    closeCMSModal();
};

function deleteItem(type, idx) {
    if (confirm("Are you sure you want to delete this entry?")) {
        cmsData[type].splice(idx, 1);
        localStorage.setItem(CMS_DB_KEY, JSON.stringify(cmsData));
        renderCMSLists();
    }
}

// Render Lists in Admin Panel
function renderCMSLists() {
    const pBody = document.getElementById('cms-list-placed');
    if(pBody) pBody.innerHTML = cmsData.placed.map((s, i) => `
        <tr>
            <td><img src="${s.img}" style="width:40px;height:40px;border-radius:50%;object-fit:cover;"></td>
            <td><b>${s.n}</b><br><small>${s.b}</small></td>
            <td>${s.c}</td><td>${s.p} LPA</td>
            <td>
                <button class="btn-edit" onclick="openCMSModal('placed', ${i})"><i class="fas fa-edit"></i></button> 
                <button class="btn-delete" onclick="deleteItem('placed', ${i})"><i class="fas fa-trash"></i></button>
            </td>
        </tr>`).join('');

    const tBody = document.getElementById('cms-list-team');
    if(tBody) tBody.innerHTML = cmsData.team.map((m, i) => `
        <tr>
            <td><img src="${m.img}" style="width:40px;height:40px;border-radius:50%;object-fit:cover;"></td>
            <td><b>${m.n}</b></td><td>${m.r}</td><td>${m.m}</td>
            <td>
                <button class="btn-edit" onclick="openCMSModal('team', ${i})"><i class="fas fa-edit"></i></button> 
                <button class="btn-delete" onclick="deleteItem('team', ${i})"><i class="fas fa-trash"></i></button>
            </td>
        </tr>`).join('');

    const rBody = document.getElementById('cms-list-rec');
    if(rBody) rBody.innerHTML = cmsData.recruiter.map((r, i) => `
        <div class="cms-pill" style="border:1px solid #ccc; padding:10px; border-radius:8px; display:inline-block; margin:5px; text-align:center;">
            <img src="${r.img}" style="width:50px; height:auto; display:block; margin-bottom:5px;">
            <span style="font-size:12px;">${r.n}</span><br>
            <i class="fas fa-edit text-blue" style="cursor:pointer;" onclick="openCMSModal('recruiter', ${i})"></i>
            <i class="fas fa-trash text-red" style="cursor:pointer; margin-left:10px;" onclick="deleteItem('recruiter', ${i})"></i>
        </div>`).join('');

    const gBody = document.getElementById('cms-list-gallery');
    if(gBody) gBody.innerHTML = cmsData.gallery.map((g, i) => `
        <div class="cms-pill" style="border:1px solid #ccc; padding:10px; border-radius:8px; display:inline-block; margin:5px; text-align:center;">
            <img src="${g.img}" style="width:60px; height:60px; object-fit:cover; display:block; margin-bottom:5px;">
            <span style="font-size:12px;">${g.c}</span><br>
            <i class="fas fa-edit text-blue" style="cursor:pointer;" onclick="openCMSModal('gallery', ${i})"></i>
            <i class="fas fa-trash text-red" style="cursor:pointer; margin-left:10px;" onclick="deleteItem('gallery', ${i})"></i>
        </div>`).join('');
}

function saveMasterCMS() {
    alert("🚀 SUCCESS: All localized data has been synced and published live!");
}

// Ek baar me dono functions chalenge page load par
document.addEventListener("DOMContentLoaded", () => {
    populateCMSFields(); 
    renderCMSLists();
});

/* ======================================================
   END OF CMS ENGINE
   ====================================================== */
// ======================================================
// 🎯 STUDENT DATABASE CONFIGURATION
// ======================================================
// ======================================================
// 1. Sabse upar variables sahi se declare karein
const STU_DB_KEY = "tp_students_master"; 
let students = JSON.parse(localStorage.getItem(STU_DB_KEY)) || []; // Iska naam 'students' hi rakhein

// 2. DOMContentLoaded ke andar functions ko sahi naam se call karein
document.addEventListener('DOMContentLoaded', () => {
    console.log("System Initializing...");
    
    // Yahan check karein: Agar aapne function ka naam 'updateLiveCharts' rakha hai 
    // toh wahi call karein, 'initCharts' nahi.
    if (typeof updateLiveCharts === 'function') {
        updateLiveCharts(students); 
    }
    
    renderStudentTable(students);
    updateStats();
});

// 3. Filter Function ko 'students' variable ke saath fix karein
function filterStudents() {
    const searchVal = document.getElementById('stu-search-input').value.toLowerCase().trim();
    const branchVal = document.getElementById('f-branch').value.toLowerCase().trim();
    const batchVal = document.getElementById('f-batch').value.toLowerCase().trim();
    const statusVal = document.getElementById('f-status').value;

    // Yahan 'students' variable hi use hoga
    const filtered = students.filter(s => {
        const sName = (s.name || "").toLowerCase();
        const sRoll = (s.roll || "").toLowerCase();
        const sBranch = (s.branch || "").toLowerCase();
        const sBatch = (s.batch || "").toLowerCase();
        const sStatus = s.status || "";

        return (sName.includes(searchVal) || sRoll.includes(searchVal)) &&
               (sBranch.includes(branchVal)) &&
               (sBatch.includes(batchVal)) &&
               (statusVal === "" || sStatus === statusVal);
    });

    renderStudentTable(filtered);
    if (typeof updateLiveCharts === 'function') {
        updateLiveCharts(filtered); // Filter hone par chart update
    }
}
// 4. TABLE RENDERER (With Error Handling)
function renderStudentTable(data = masterStudents) {
    const tbody = document.getElementById('student-table-body');
    if (!tbody) return;

    if (data.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:40px; color:#94a3b8;">No records found.</td></tr>`;
        return;
    }

    tbody.innerHTML = data.map(s => `
        <tr>
            <td>
                <div style="display:flex; align-items:center; gap:12px;">
                    <div style="width:32px; height:32px; border-radius:50%; background:#002e5d; color:white; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:12px;">${s.name.charAt(0)}</div>
                    <div><strong>${s.name}</strong><br><small>${s.email}</small></div>
                </div>
            </td>
            <td style="font-family:monospace; font-weight:700;">${s.roll}</td>
            <td><strong>${s.branch}</strong><br><small>${s.batch}</small></td>
            <td>
                <span class="badge-pro ${s.status.toLowerCase()}">${s.status}</span>
                <div style="font-size:11px; margin-top:4px; color:#059669;">${s.company || ''}</div>
            </td>
            <td><small>${s.source || 'Admin'}</small></td>
            <td>
                <i class="fas fa-edit" style="color:orange; cursor:pointer; margin-right:10px;" onclick="openStuModal('edit', '${s.id}')"></i>
                <i class="fas fa-trash" style="color:red; cursor:pointer;" onclick="deleteStudent('${s.id}')"></i>
            </td>
        </tr>
    `).join('');
}

// 5. DATA OPERATIONS (Add/Edit/Delete)
function saveStudentData() {
    const name = document.getElementById('m-name').value;
    const roll = document.getElementById('m-roll').value;
    
    if(!name || !roll) return alert("Bhai, Name aur Roll Number zaroori hai!");

    const studentObj = {
        id: editId || 'STU' + Date.now(),
        name: name,
        roll: roll,
        email: document.getElementById('m-email').value,
        branch: document.getElementById('m-branch').value,
        batch: document.getElementById('m-batch').value,
        status: document.getElementById('m-status').value,
        company: document.getElementById('m-company').value,
        source: 'Admin'
    };

    if (editId) {
        const idx = masterStudents.findIndex(x => x.id === editId);
        masterStudents[idx] = studentObj;
    } else {
        masterStudents.push(studentObj);
    }

    localStorage.setItem(STU_DB_KEY, JSON.stringify(masterStudents));
    refreshAllUI();
    closeStuModal();
}

function deleteStudent(id) {
    if(confirm("Confirm Delete?")) {
        masterStudents = masterStudents.filter(s => s.id !== id);
        localStorage.setItem(STU_DB_KEY, JSON.stringify(masterStudents));
        refreshAllUI();
    }
}

// 6. ANALYTICS HELPERS
function updateStats() {
    if(document.getElementById('count-total')) document.getElementById('count-total').innerText = masterStudents.length;
    if(document.getElementById('count-placed')) document.getElementById('count-placed').innerText = masterStudents.filter(s => s.status === 'Placed').length;
}

function openStuModal(mode, id = null) {
    editId = id;
    document.getElementById('stuModal').style.display = 'flex';
    if(mode === 'edit') {
        const s = masterStudents.find(x => x.id === id);
        document.getElementById('m-name').value = s.name;
        document.getElementById('m-roll').value = s.roll;
        document.getElementById('m-email').value = s.email;
        document.getElementById('m-branch').value = s.branch;
        document.getElementById('m-batch').value = s.batch;
        document.getElementById('m-status').value = s.status;
        document.getElementById('m-company').value = s.company || '';
    }
}

function closeStuModal() { document.getElementById('stuModal').style.display = 'none'; }
let myPieChart = null;
let myBarChart = null;

function filterStudents() {
    // Inputs se values lena aur extra space hatana
    const searchVal = document.getElementById('stu-search-input').value.toLowerCase().trim();
    const branchVal = document.getElementById('f-branch').value.toLowerCase().trim();
    const batchVal = document.getElementById('f-batch').value.toLowerCase().trim();
    const statusVal = document.getElementById('f-status').value;

    // Filter Logic
    const filtered = students.filter(s => {
        const sName = (s.name || "").toLowerCase();
        const sRoll = (s.roll || "").toLowerCase();
        const sBranch = (s.branch || "").toLowerCase();
        const sBatch = (s.batch || "").toLowerCase();
        const sStatus = s.status || "";

        return (sName.includes(searchVal) || sRoll.includes(searchVal)) &&
               (sBranch.includes(branchVal)) &&
               (sBatch.includes(batchVal)) &&
               (statusVal === "" || sStatus === statusVal);
    });

    // Table update karna
    renderStudentTable(filtered);
    
    // CHART KO LIVE UPDATE KARNA (Yahan fix hai)
    updateLiveCharts(filtered); 
}

function updateLiveCharts(dataForChart) {
    const pieCtx = document.getElementById('placementPieChart');
    const barCtx = document.getElementById('branchBarChart');

    if (!pieCtx || !barCtx) return;

    // Purane charts ko delete karna taaki naya data dikhe
    if (myPieChart) myPieChart.destroy();
    if (myBarChart) myBarChart.destroy();

    const placedCount = dataForChart.filter(s => s.status === 'Placed').length;
    const totalCount = dataForChart.length;

    // Pie Chart Render
    myPieChart = new Chart(pieCtx.getContext('2d'), {
        type: 'doughnut',
        data: {
            labels: ['Placed', 'Remaining'],
            datasets: [{
                data: [placedCount, totalCount - placedCount],
                backgroundColor: ['#10b981', '#f1f5f9']
            }]
        },
        options: { responsive: true, maintainAspectRatio: false }
    });

    // Bar Chart Render (Branch wise)
    const branches = [...new Set(dataForChart.map(s => s.branch))].filter(Boolean);
    myBarChart = new Chart(barCtx.getContext('2d'), {
        type: 'bar',
        data: {
            labels: branches,
            datasets: [{
                label: 'Students',
                data: branches.map(b => dataForChart.filter(s => s.branch === b).length),
                backgroundColor: '#3b82f6'
            }]
        },
        options: { responsive: true, maintainAspectRatio: false }
    });
}

/* ======================================================
   ADVANCED STUDENT DATABASE ENGINE (TWO-WAY SYNC)
   ====================================================== */
const MASTER_DB_KEY = "tp_students"; // Ye wahi key hai jo student portal use karta hai

document.addEventListener('DOMContentLoaded', () => {
    // Sirf tabhi load ho agar Student Database tab active ho
    loadStuDB();
});

function switchStuTab(tabId, element) {
    document.querySelectorAll('.stu-tab-pane').forEach(t => t.classList.remove('active'));
    document.getElementById('stu-tab-' + tabId).classList.add('active');
    
    document.querySelectorAll('.stu-tab-btn').forEach(b => b.classList.remove('active'));
    element.classList.add('active');

    loadStuDB();
}

function loadStuDB() {
    let allStu = JSON.parse(localStorage.getItem(MASTER_DB_KEY)) || [];
    
    // Calculate Analytics
    let pending = allStu.filter(s => s.accStatus === 'Pending' || !s.accStatus);
    let verified = allStu.filter(s => s.accStatus === 'Active');
    let placed = verified.filter(s => s.status === 'Placed');

    // Update Badges & Counters
    document.getElementById('badge-pending').innerText = pending.length;
    document.getElementById('count-total').innerText = verified.length;
    document.getElementById('count-placed').innerText = placed.length;
    document.getElementById('count-verify').innerText = pending.length;

    renderStuPending(pending);
    renderMasterDB(verified);
    renderStuHistory(placed);
    drawStuBranchChart(verified);
}

// --- 1. PENDING SIGNUPS ---
function renderStuPending(pendingData) {
    const tbody = document.getElementById('stu-pending-tbody');
    tbody.innerHTML = pendingData.map(s => `
        <tr>
            <td><strong>${s.name}</strong><br><small>${s.email}</small></td>
            <td>${s.branch}</td>
            <td>${s.roll || '-'}</td>
            <td>${s.batch || '-'}</td>
            <td>
                <button class="btn-pro primary" style="background:#10b981;" onclick="verifyStu('${s.email}')"><i class="fas fa-check"></i> Approve</button>
                <button class="btn-pro primary" style="background:#ef4444;" onclick="rejectStu('${s.email}')"><i class="fas fa-times"></i> Reject</button>
            </td>
        </tr>
    `).join('') || `<tr><td colspan="5" style="text-align:center;">No pending signups.</td></tr>`;
}

function verifyStu(email) {
    let allStu = JSON.parse(localStorage.getItem(MASTER_DB_KEY)) || [];
    let idx = allStu.findIndex(s => s.email === email);
    if(idx !== -1) {
        allStu[idx].accStatus = 'Active';
        localStorage.setItem(MASTER_DB_KEY, JSON.stringify(allStu));
        logStuActivity(`Approved account for <span>${allStu[idx].name}</span>`);
        loadStuDB();
    }
}
function rejectStu(email) {
    if(confirm("Reject and delete this signup permanently?")) {
        let allStu = JSON.parse(localStorage.getItem(MASTER_DB_KEY)) || [];
        allStu = allStu.filter(s => s.email !== email);
        localStorage.setItem(MASTER_DB_KEY, JSON.stringify(allStu));
        logStuActivity(`Rejected signup for <span>${email}</span>`);
        loadStuDB();
    }
}

// --- 2. MASTER DATABASE ---
function renderMasterDB() {
    let allStu = JSON.parse(localStorage.getItem(MASTER_DB_KEY)) || [];
    let verified = allStu.filter(s => s.accStatus === 'Active' || s.accStatus === 'Blocked');
    
    // Filters
    let search = (document.getElementById('f-search') ? document.getElementById('f-search').value.toLowerCase() : "");
    let branch = document.getElementById('f-branch') ? document.getElementById('f-branch').value : "";
    let status = document.getElementById('f-status') ? document.getElementById('f-status').value : "";

    let filtered = verified.filter(s => {
        let matchS = s.name.toLowerCase().includes(search) || (s.roll && s.roll.toLowerCase().includes(search));
        let matchB = branch === "" || s.branch === branch;
        let matchSt = status === "" || (status === 'Blocked' ? s.accStatus === 'Blocked' : s.status === status);
        return matchS && matchB && matchSt;
    });

    const tbody = document.getElementById('stu-master-tbody');
    tbody.innerHTML = filtered.map(s => {
        let statusBadge = s.status === 'Placed' ? '<span class="badge-pro placed">Placed</span>' : '<span class="badge-pro pending">Pending</span>';
        if(s.accStatus === 'Blocked') statusBadge = '<span class="badge-pro" style="background:#fee2e2; color:#b91c1c;">Blocked</span>';
        
        return `
        <tr>
            <td><img src="${s.photo || 'https://ui-avatars.com/api/?name='+s.name}" style="width:30px; border-radius:50%; vertical-align:middle; margin-right:10px;"> <strong>${s.name}</strong><br><small>${s.email}</small></td>
            <td><strong>${s.roll || 'N/A'}</strong><br><small>${s.branch}</small></td>
            <td>${s.cgpa || '0.00'} <br><small class="text-red">${s.backlogs || '0'} Backlogs</small></td>
            <td>${statusBadge}<br><small style="color:green;">${s.company || ''}</small></td>
            <td>
                <i class="fas fa-eye text-primary" style="cursor:pointer; margin:0 5px;" onclick="viewStuProfile('${s.email}')" title="View 360 Profile"></i>
                <i class="fas fa-edit text-gold" style="cursor:pointer; margin:0 5px;" onclick="editStuProfile('${s.email}')" title="Admin Override"></i>
                <i class="fas fa-ban" style="cursor:pointer; margin:0 5px; color:${s.accStatus==='Blocked'?'green':'red'};" onclick="blockStu('${s.email}')" title="${s.accStatus==='Blocked'?'Unblock':'Block Login'}"></i>
            </td>
        </tr>
    `}).join('') || `<tr><td colspan="5" style="text-align:center;">No records match your filters.</td></tr>`;
}

// --- 3. MODALS & OVERRIDE ---
function closeModals() {
    document.querySelectorAll('.modal-ui-overlay').forEach(m => m.style.display = 'none');
}

function viewStuProfile(email) {
    let allStu = JSON.parse(localStorage.getItem(MASTER_DB_KEY)) || [];
    let s = allStu.find(x => x.email === email);
    if(!s) return;

    let html = `
        <div class="profile-360-grid">
            <div class="profile-360-left">
                <img src="${s.photo || 'https://ui-avatars.com/api/?name='+s.name}">
                <h3 style="margin-top:10px;">${s.name}</h3>
                <p class="text-muted">${s.branch} | ${s.batch || 'N/A'}</p>
                <div class="badge-pro ${s.status === 'Placed'?'placed':'pending'}" style="display:inline-block; margin-top:5px;">${s.status}</div>
            </div>
            <div class="profile-360-right">
                <table>
                    <tr><td>Email ID (Login)</td><td>${s.email}</td></tr>
                    <tr><td>Roll Number</td><td>${s.roll || '-'}</td></tr>
                    <tr><td>Phone / Parents</td><td>${s.phone || '-'} / ${s.parentPhone || '-'}</td></tr>
                    <tr><td>CGPA / Backlogs</td><td>${s.cgpa || '-'} / ${s.backlogs || '0'}</td></tr>
                    <tr><td>Skills</td><td>${s.skills || '-'}</td></tr>
                    <tr><td>LinkedIn</td><td>${s.linkedin ? `<a href="${s.linkedin}" target="_blank">View Profile</a>` : '-'}</td></tr>
                    <tr><td>Resume</td><td>${s.resume ? `<a href="${s.resume}" download>Download PDF</a>` : 'Not Uploaded'}</td></tr>
                </table>
            </div>
        </div>
    `;
    document.getElementById('full-profile-content').innerHTML = html;
    document.getElementById('viewProfileModal').style.display = 'flex';
}

function editStuProfile(email) {
    let allStu = JSON.parse(localStorage.getItem(MASTER_DB_KEY)) || [];
    let s = allStu.find(x => x.email === email);
    if(!s) return;

    document.getElementById('ov-email').value = s.email;
    document.getElementById('ov-name').value = s.name;
    document.getElementById('ov-roll').value = s.roll || "";
    document.getElementById('ov-branch').value = s.branch;
    document.getElementById('ov-cgpa').value = s.cgpa || "";
    document.getElementById('ov-backlogs').value = s.backlogs || "0";
    document.getElementById('ov-status').value = s.status || "Pending";
    document.getElementById('ov-company').value = s.company || "";
    document.getElementById('ov-ctc').value = s.ctc || "";

    document.getElementById('editOverrideModal').style.display = 'flex';
}

document.getElementById('override-form').onsubmit = function(e) {
    e.preventDefault();
    let email = document.getElementById('ov-email').value;
    let allStu = JSON.parse(localStorage.getItem(MASTER_DB_KEY)) || [];
    let idx = allStu.findIndex(x => x.email === email);
    
    if(idx !== -1) {
        let oldStatus = allStu[idx].status;
        allStu[idx].name = document.getElementById('ov-name').value;
        allStu[idx].roll = document.getElementById('ov-roll').value;
        allStu[idx].branch = document.getElementById('ov-branch').value;
        allStu[idx].cgpa = document.getElementById('ov-cgpa').value;
        allStu[idx].backlogs = document.getElementById('ov-backlogs').value;
        
        let newStatus = document.getElementById('ov-status').value;
        allStu[idx].status = newStatus;
        allStu[idx].company = document.getElementById('ov-company').value;
        allStu[idx].ctc = document.getElementById('ov-ctc').value;

        // Auto History
        if(newStatus === "Placed" && oldStatus !== "Placed") {
            if(!allStu[idx].placementHistory) allStu[idx].placementHistory = [];
            allStu[idx].placementHistory.push({
                company: allStu[idx].company, package: allStu[idx].ctc, date: new Date().toLocaleDateString()
            });
        }

        localStorage.setItem(MASTER_DB_KEY, JSON.stringify(allStu));
        logStuActivity(`Super Admin updated data for <span>${allStu[idx].name}</span>`);
        closeModals();
        loadStuDB();
    }
};

function blockStu(email) {
    let allStu = JSON.parse(localStorage.getItem(MASTER_DB_KEY)) || [];
    let idx = allStu.findIndex(x => x.email === email);
    if(idx !== -1) {
        let isBlocked = allStu[idx].accStatus === 'Blocked';
        allStu[idx].accStatus = isBlocked ? 'Active' : 'Blocked';
        localStorage.setItem(MASTER_DB_KEY, JSON.stringify(allStu));
        logStuActivity(`Account ${isBlocked ? 'unblocked' : 'blocked'} for <span>${allStu[idx].name}</span>`);
        loadStuDB();
    }
}

// --- 4. HISTORY, UPLOAD & UTILS ---
function renderStuHistory(placedData) {
    const tbody = document.getElementById('stu-history-tbody');
    tbody.innerHTML = placedData.map(s => {
        let hist = s.placementHistory ? s.placementHistory[s.placementHistory.length-1] : {date: 'N/A'};
        return `
        <tr>
            <td><strong>${s.name}</strong></td>
            <td>${s.roll || '-'} <br><small>${s.branch}</small></td>
            <td><span class="badge-pro placed">${s.company}</span></td>
            <td>${s.ctc || '-'}</td>
            <td>${hist.date}</td>
        </tr>
    `}).join('') || `<tr><td colspan="5" style="text-align:center;">No placement history found.</td></tr>`;
}

document.getElementById('single-add-form').onsubmit = function(e) {
    e.preventDefault();
    let allStu = JSON.parse(localStorage.getItem(MASTER_DB_KEY)) || [];
    let email = document.getElementById('add-s-email').value;
    if(allStu.find(s => s.email === email)) return alert("Email already exists!");

    let newS = {
        name: document.getElementById('add-s-name').value,
        email: email, roll: document.getElementById('add-s-roll').value,
        branch: document.getElementById('add-s-branch').value,
        batch: document.getElementById('add-s-batch').value,
        password: "123", accStatus: "Active", status: "Pending" // Default approved
    };
    allStu.push(newS);
    localStorage.setItem(MASTER_DB_KEY, JSON.stringify(allStu));
    logStuActivity(`Admin manually added student <span>${newS.name}</span>`);
    e.target.reset();
    loadStuDB();
    alert("Student Added Directly to Master Database!");
};

function exportMasterCSV() {
    let allStu = JSON.parse(localStorage.getItem(MASTER_DB_KEY)) || [];
    let csv = "Name,Email,RollNo,Branch,Batch,CGPA,Status,Company,CTC\n";
    allStu.filter(s => s.accStatus === 'Active').forEach(s => {
        csv += `${s.name},${s.email},${s.roll||''},${s.branch},${s.batch||''},${s.cgpa||''},${s.status},${s.company||''},${s.ctc||''}\n`;
    });
    let blob = new Blob([csv], { type: 'text/csv' });
    let url = window.URL.createObjectURL(blob);
    let a = document.createElement('a'); a.href = url; a.download = 'GPR_Placement_Database.csv';
    a.click();
}

function logStuActivity(msg) {
    let list = document.getElementById('stu-activity-log');
    if(!list) return;
    let li = document.createElement('li');
    li.innerHTML = `[${new Date().toLocaleTimeString()}] ${msg}`;
    list.prepend(li);
}

function openBroadcastModal() { document.getElementById('broadcastModal').style.display = 'flex'; }
function sendBroadcast() {
    alert("Notice Broadcasted successfully to all student dashboards!");
    closeModals();
}

// Draw simple chart
let sChart = null;
function drawStuBranchChart(verifiedData) {
    const ctx = document.getElementById('stuBranchPieChart');
    if(!ctx) return;
    if(sChart) sChart.destroy();
    
    let branches = ['CSE', 'Civil', 'Electrical', 'Mechanical'];
    let data = branches.map(b => verifiedData.filter(s => s.branch === b && s.status === 'Placed').length);

    sChart = new Chart(ctx, {
        type: 'doughnut',
        data: { labels: branches, datasets: [{ data: data, backgroundColor: ['#003366', '#a50000', '#f59e0b', '#10b981'] }] },
        options: { responsive: true, maintainAspectRatio: false }
    });
}
// --- 1. LOAD ALL STUDENTS IN ADMIN PANEL ---
function loadAdminStudents() {
    // tp_students mein saare signup kiye hue bacche hain
    let allStudents = JSON.parse(localStorage.getItem('tp_students')) || [];
    const tbody = document.getElementById('admin-student-list');
    tbody.innerHTML = ""; // Purana data clear karein

    // Reverse loop taaki naya signup (latest) sabse upar dikhe
    for (let i = allStudents.length - 1; i >= 0; i--) {
        let student = allStudents[i];
        
        // Status ke hisaab se badge color
        let statusBadge = student.status === "Placed" 
            ? `<span style="background:#d4edda; color:#155724; padding:3px 8px; border-radius:12px; font-size:12px; font-weight:bold;">Placed</span>`
            : `<span style="background:#fff3cd; color:#856404; padding:3px 8px; border-radius:12px; font-size:12px; font-weight:bold;">Pending</span>`;

        let row = `
            <tr>
                <td><strong>${student.name}</strong></td>
                <td>${student.email}</td>
                <td>${student.branch}</td>
                <td>${student.roll || "<span style='color:red; font-size:12px;'>Not Updated</span>"}</td>
                <td>${statusBadge}</td>
                <td>
                    <button onclick="updateStudentPlacement('${student.email}')" style="background:#003366; color:white; border:none; padding:5px 10px; border-radius:4px; cursor:pointer; font-size:12px;">
                        <i class="fas fa-edit"></i> Update Status
                    </button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    }
}

// Page load par table ko render karein
window.onload = loadAdminStudents;


// --- 2. UPDATE STUDENT DATA FROM ADMIN PANEL ---
// Jab Admin 'Update Status' button dabayega, ye chalega
function updateStudentPlacement(studentEmail) {
    let allStudents = JSON.parse(localStorage.getItem('tp_students')) || [];
    let studentIndex = allStudents.findIndex(s => s.email === studentEmail);

    if(studentIndex !== -1) {
        let student = allStudents[studentIndex];
        
        // Admin se naya data puchenge (Real project me iske liye ek chota popup modal banate hain)
        let newStatus = prompt(`Update Status for ${student.name} (Type 'Placed' or 'Pending'):`, student.status);
        
        if (newStatus === "Placed") {
            let companyName = prompt("Enter Company Name:");
            let packageAmt = prompt("Enter Package (e.g., 4.5 LPA):");
            
            // Student ka data update kiya
            student.status = "Placed";
            student.company = companyName;
            student.ctc = packageAmt;
            
            // Placement history me add kar diya
            if(!student.placementHistory) student.placementHistory = [];
            student.placementHistory.push({
                company: companyName,
                package: packageAmt,
                date: new Date().toLocaleDateString() // Aaj ki date
            });

        } else if (newStatus === "Pending") {
            student.status = "Pending";
            student.company = "N/A";
        }

        // Updated data wapas LocalStorage me save kiya
        allStudents[studentIndex] = student;
        localStorage.setItem('tp_students', JSON.stringify(allStudents));
        
        alert("Student data updated successfully!");
        loadAdminStudents(); // Table refresh karein
    }
}

//Extra-10-04-2026
/* ==========================================================================
   🚀 UNIFIED RESULT PROCESSING & BULK UPLOAD ENGINE
   ========================================================================== */
/* ==========================================================================
   🚀 MASTER RESULT PROCESSING ENGINE - FIXED & WORKING
   ========================================================================== */

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;

async function handleBulkUpload() {
    const fileInput = document.getElementById('bulk-excel-input');
    const statusDiv = document.getElementById('upload-status');
    
    if (!fileInput.files.length) {
        alert("Pehle Excel/CSV file select karein!");
        return;
    }

    // 1. Details mangna (Prompts)
    const companyName = prompt("Enter Company Name (e.g. TCS):");
    if (!companyName) return; 

    const releaseDate = prompt("Enter Result Date:", new Date().toLocaleDateString());
    const packageLPA = prompt("Enter Package (LPA):", "N/A");

    const file = fileInput.files[0];
    const reader = new FileReader();

    reader.onload = function(e) {
        try {
            const data = e.target.result;
            const workbook = XLSX.read(data, { type: 'binary' });
            const sheetName = workbook.SheetNames[0];
            const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { header: 1 });

            // Empty check
            if (rows.length === 0) throw new Error("File khali hai!");

            processPlacementResults(rows, companyName, releaseDate, packageLPA);
        } catch (err) {
            alert("Error: " + err.message);
        }
    };

    reader.readAsBinaryString(file);
}

function processPlacementResults(rows, company, date, lpa) {
    // Sabhi jagah ek hi key use hogi: tp_students
    let masterStudents = JSON.parse(localStorage.getItem('tp_students')) || [];
    let matchedStudentsForUI = [];
    let matchCount = 0;

    rows.forEach(row => {
        const rowStr = row.join(' ');
        const match = rowStr.match(EMAIL_REGEX);
        const email = match ? match[0].toLowerCase().trim() : null;

        if (email) {
            let sIdx = masterStudents.findIndex(s => s.email.toLowerCase() === email);
            
            if (sIdx !== -1) {
                let student = masterStudents[sIdx];
                
                // Initialize array agar nahi hai
                if (!student.placementHistory) student.placementHistory = [];
                
                // Duplicate selection check (ek hi company ki double entry na ho)
                const exists = student.placementHistory.some(h => h.company === company && h.date === date);
                
                if (!exists) {
                    const newEntry = {
                        company: company,
                        date: date,
                        package: lpa,
                        timestamp: Date.now()
                    };
                    
                    student.placementHistory.push(newEntry);
                    student.status = "Placed"; // Status update
                    student.company = company; // Latest company set karein
                    
                    masterStudents[sIdx] = student;
                    matchedStudentsForUI.push(student);
                    matchCount++;
                }
            }
        }
    });

    // MASTER DATABASE UPDATE
    localStorage.setItem('tp_students', JSON.stringify(masterStudents));
    
    // UI FEEDBACK
    document.getElementById('upload-status').innerHTML = 
        `<span style="color:green; font-weight:bold;">✅ ${matchCount} Students matched and notified!</span>`;
    
    // Refresh Tables
    renderMatchedResultsUI(matchedStudentsForUI);
    if(typeof renderMasterDB === 'function') renderMasterDB();
    
    alert("Result Processing Completed Successfully!");
}

function renderMatchedResultsUI(matchedList) {
    const section = document.getElementById('matched-results-section');
    const tbody = document.getElementById('matched-results-tbody');
    
    if (!tbody) return;
    section.style.display = 'block'; // Hidden section ko dikhao

    if (matchedList.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;">Naya data match nahi hua.</td></tr>`;
        return;
    }

    tbody.innerHTML = matchedList.map(s => `
        <tr>
            <td>
                <div style="display:flex; align-items:center; gap:10px;">
                    <img src="${s.photo || 'https://ui-avatars.com/api/?name='+encodeURIComponent(s.name)}" style="width:35px; height:35px; border-radius:50%; border:2px solid #002e5d;">
                    <div><strong>${s.name}</strong><br><small>${s.email}</small></div>
                </div>
            </td>
            <td>
                <div style="display:flex; flex-wrap:wrap; gap:5px;">
                    ${(s.placementHistory || []).map(h => `
                        <span class="tag-item" style="background:#dcfce7; color:#15803d; padding:2px 8px; border-radius:4px; font-size:11px; font-weight:700; border:1px solid #bbf7d0;">
                            ${h.company}
                        </span>
                    `).join('')}
                </div>
            </td>
            <td><span class="badge-pro placed">SUCCESS</span></td>
            <td>
                <button class="btn-pro secondary" style="padding:4px 8px; font-size:11px;" onclick="viewStuProfile('${s.email}')">
                    <i class="fas fa-eye"></i> Profile
                </button>
            </td>
        </tr>
    `).join('');
}