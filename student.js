// --- 1. AUTHENTICATION GUARD ---
let activeSession = JSON.parse(localStorage.getItem('active_student_session'));

if (!activeSession) {
    alert("Unauthorized Access! Please Login first.");
    window.location.replace('index.html'); 
}

// Variables to hold base64 files
let photoBase64 = activeSession.photo || "";
let resumeBase64 = activeSession.resume || "";
let resumeName = activeSession.resumeName || "";

// --- 2. ADMIN SYNC (Fetch latest data from Admin DB on load) ---
function syncFromAdminDB() {
    let allStudents = JSON.parse(localStorage.getItem('tp_students')) || [];
    let updatedStudent = allStudents.find(s => s.email === activeSession.email);
    
    if(updatedStudent) {
        // If admin changed status, company, or history, we get it here
        activeSession = updatedStudent;
        localStorage.setItem('active_student_session', JSON.stringify(activeSession));
        photoBase64 = activeSession.photo || "";
        resumeBase64 = activeSession.resume || "";
        resumeName = activeSession.resumeName || "";
    }
}

// --- 3. LOAD DASHBOARD DATA ---
function loadDashboard() {
    // 1st Step: Sync from Master Database
    syncFromAdminDB();

    // Default Avatar logic
    const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(activeSession.name)}&background=003366&color=fff`;
    const finalPhoto = photoBase64 ? photoBase64 : defaultAvatar;

    // Topbar Profile
    document.getElementById('display-first-name').innerText = activeSession.name.split(' ')[0];
    document.getElementById('display-nav-name').innerText = activeSession.name;
    document.getElementById('display-nav-roll').innerText = activeSession.roll;
    document.getElementById('nav-avatar').src = finalPhoto;

    // Profile Details Card
    document.getElementById('p-photo-large').src = finalPhoto;
    document.getElementById('p-name').innerText = activeSession.name;
    document.getElementById('p-email').innerText = activeSession.email;
    document.getElementById('p-roll').innerText = activeSession.roll;
    document.getElementById('p-branch').innerText = activeSession.branch;
    
    document.getElementById('p-phone').innerText = activeSession.phone || "Not Updated";
    document.getElementById('p-father').innerText = activeSession.father || "Not Updated";
    document.getElementById('p-mother').innerText = activeSession.mother || "Not Updated";
    document.getElementById('p-skills').innerText = activeSession.skills || "Not Updated";
    
    // LinkedIn Link
    if(activeSession.linkedin) {
        document.getElementById('p-linkedin').innerHTML = `<a href="${activeSession.linkedin}" target="_blank">View Profile</a>`;
    } else {
        document.getElementById('p-linkedin').innerText = "Not Updated";
    }

    // Resume Link
    if(resumeBase64) {
        document.getElementById('p-resume').innerHTML = `<a href="${resumeBase64}" download="${resumeName}">Download CV</a>`;
    } else {
        document.getElementById('p-resume').innerText = "Not Uploaded";
    }

    // Stats Card
    document.getElementById('display-stat-cgpa').innerText = activeSession.cgpa || "0.00";
    
    // Placement Status Box Logic
    const statusBox = document.getElementById('placement-banner');
    const statusText = document.getElementById('p-status');
    const compText = document.getElementById('p-company-details');
    const statStatus = document.getElementById('display-stat-status');

    if (activeSession.status === "Placed") {
        statusBox.className = "status-box placed";
        statusText.innerText = "Congratulations! You are Placed.";
        compText.innerHTML = `<strong>Current Company:</strong> ${activeSession.company}`;
        statStatus.innerText = "Placed";
        statStatus.style.color = "#155724";
        document.querySelector('.fa-award').style.color = "#155724";
    } else {
        statusBox.className = "status-box";
        statusText.innerText = "Pending";
        compText.innerText = "Keep improving your skills. You are in the process.";
    }

    // Render Placement History Table
    renderPlacementHistory();
}

function renderPlacementHistory() {
    const historyBody = document.getElementById('history-body');
    const historyList = activeSession.placementHistory || [];

    if (historyList.length === 0) {
        historyBody.innerHTML = `<tr><td colspan="3" style="text-align:center; color:#666;">No selection history yet.</td></tr>`;
        return;
    }

    let html = '';
    historyList.forEach(item => {
        html += `
            <tr>
                <td><strong>${item.company}</strong></td>
                <td>${item.date}</td>
                <td>${item.package || 'N/A'}</td>
            </tr>
        `;
    });
    historyBody.innerHTML = html;
}

window.onload = loadDashboard;


// --- 4. EDIT PROFILE & FILE READERS ---
const modal = document.getElementById('editModal');

function openEditModal() {
    document.getElementById('edit-phone').value = activeSession.phone || "";
    document.getElementById('edit-cgpa').value = activeSession.cgpa || "";
    document.getElementById('edit-father').value = activeSession.father || "";
    document.getElementById('edit-mother').value = activeSession.mother || "";
    document.getElementById('edit-linkedin').value = activeSession.linkedin || "";
    document.getElementById('edit-skills').value = activeSession.skills || "";
    modal.style.display = 'flex';
}

function closeEditModal() {
    modal.style.display = 'none';
}


// Convert image to base64
document.getElementById('edit-photo').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if(file) {
        const reader = new FileReader();
        reader.onload = function(event) { photoBase64 = event.target.result; };
        reader.readAsDataURL(file);
    }
});

// Convert PDF to base64
document.getElementById('edit-resume').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if(file && file.type === "application/pdf") {
        resumeName = file.name;
        const reader = new FileReader();
        reader.onload = function(event) { resumeBase64 = event.target.result; };
        reader.readAsDataURL(file);
    } else {
        alert("Please upload a valid PDF file.");
        this.value = "";
    }
});

// Submit Form and Sync to Admin
document.getElementById('profile-form').onsubmit = function(e) {
    e.preventDefault();

    // 1. Update Active Session
    activeSession.phone = document.getElementById('edit-phone').value;
    activeSession.cgpa = document.getElementById('edit-cgpa').value;
    activeSession.father = document.getElementById('edit-father').value;
    activeSession.mother = document.getElementById('edit-mother').value;
    activeSession.linkedin = document.getElementById('edit-linkedin').value;
    activeSession.skills = document.getElementById('edit-skills').value;
    activeSession.photo = photoBase64;
    activeSession.resume = resumeBase64;
    activeSession.resumeName = resumeName;

    localStorage.setItem('active_student_session', JSON.stringify(activeSession));

    // 2. MASTER SYNC (Update main tp_students array for Admin)
    let allStudents = JSON.parse(localStorage.getItem('tp_students')) || [];
    let studentIndex = allStudents.findIndex(s => s.email === activeSession.email);
    
    if(studentIndex !== -1) {
        allStudents[studentIndex] = activeSession;
        localStorage.setItem('tp_students', JSON.stringify(allStudents));
    }

    alert("Profile Updated Successfully! Sent to Admin Database.");
    closeEditModal();
    loadDashboard(); 
};

// --- 5. LOGOUT SYSTEM ---
function logout() {
    if(confirm("Are you sure you want to logout?")) {
        localStorage.removeItem('active_student_session');
        window.location.replace('index.html');
    }
}

// --- 6. MOBILE SIDEBAR TOGGLE ---
function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('active');
}


0//Extra 10-04-2026


// Student dashboard load function mein ye add karein
function loadSyncUpdates() {
    // 1. Placement Selection Alert
    if (activeSession.status === "Placed") {
        const lastCompany = activeSession.companies[activeSession.companies.length - 1];
        document.getElementById('p-company-details').innerHTML = 
            `<h3 style="color:green">🎉 Selected in ${lastCompany.company}</h3>`;
    }

    // 2. Notices Sync
    const notices = JSON.parse(localStorage.getItem('tp_notices')) || [];
    const noticeContainer = document.getElementById('notif-list'); // Ensure this ID exists
    if(noticeContainer) {
        noticeContainer.innerHTML = notices.map(n => `
            <div class="notice-item" style="border-bottom:1px solid #eee; padding:10px;">
                <strong>${n.title}</strong> <small>${n.date}</small>
                <p style="font-size:12px;">${n.message}</p>
            </div>
        `).join('');
    }
}

function loadRealTimeUpdates() {
    // 1. Sync Placement Status from Master DB
    const masterStudents = JSON.parse(localStorage.getItem('tp_students')) || [];
    const me = masterStudents.find(s => s.email === activeSession.email);
    
    if(me) {
        activeSession.status = me.status;
        activeSession.companies = me.companies;
        // Update UI
        const banner = document.getElementById('placement-banner');
        if(me.status === "Placed") {
            banner.className = "status-box placed";
            const lastComp = me.companies[me.companies.length - 1];
            banner.innerHTML = `<h2>🎉 Congratulations!</h2><p>You are Selected in <strong>${lastComp.company}</strong> (${lastComp.package})</p>`;
        }
    }

    // 2. Load Notices from Admin
    const notices = JSON.parse(localStorage.getItem('tp_notices')) || [];
    const noticeContainer = document.getElementById('notif-list'); // Modal ya dashboard div ka ID
    if(noticeContainer) {
        noticeContainer.innerHTML = notices.map(n => `
            <div class="notice-item" style="border-bottom:1px solid #eee; padding:10px; background:#fffbe6;">
                <strong style="color:#856404;">${n.title}</strong> <small>${n.date}</small>
                <p style="font-size:12px; margin-top:5px;">${n.message}</p>
            </div>
        `).join('');
    }
}