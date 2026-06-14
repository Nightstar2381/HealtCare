// ================= 1. GLOBAL STATE & DATA =================
let allDoctors = [];
let allAppointments = [];
let currentUser = { user_id: "u007", name: "Mary Johnson (Demo)", phone: "092-333-4444" }; 

let currentMonth = 5; // June (0-indexed)
let currentYear = 2026;
const thaiMonths = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];

// ================= 2. INITIALIZATION =================
document.addEventListener('DOMContentLoaded', async () => {
    const userDataString = localStorage.getItem('user_data');
    if (userDataString) {
        currentUser = JSON.parse(userDataString);
    }
    const usernameEl = document.getElementById('username');
    if(usernameEl) usernameEl.innerText = currentUser.name;

    await loadDatabase();
    
    // หลังจากโหลด Database แล้ว ให้สร้าง Option ใน Dropdown
    populateDepartments();
    populateDoctors('ALL');
    renderCalendar();
});

// ================= 3. DATABASE FETCHING LOGIC =================
async function loadDatabase() {
    try {
        const docRes = await fetch('data/doctors.json');
        if (!docRes.ok) throw new Error("Doctors JSON not found");
        allDoctors = await docRes.json();
        console.log(allDoctors);
        

        const aptRes = await fetch('data/appointments.json');
        if (!aptRes.ok) throw new Error("Appointments JSON not found");
        allAppointments = await aptRes.json();
        
        console.log("โหลดฐานข้อมูลจาก JSON สำเร็จ!");
    } catch (error) {
        console.warn("ไม่พบไฟล์ JSON, ระบบจะใช้ข้อมูลสำรอง (Fallback Data)");
        allDoctors = [
            { "doctor_id": "doc-01", "name": "Dr. Alice Smith", "department": "Psychiatry" },
            { "doctor_id": "doc-06", "name": "Dr. Kenji Jai-ngam", "department": "Cardiology" },
            { "doctor_id": "doc-17", "name": "Dr. Michael Brown", "department": "Oncology" },
            { "doctor_id": "doc-24", "name": "Dr. Peter Doe", "department": "Gynecology" },
            { "doctor_id": "doc-31", "name": "Dr. Somsak Munkong", "department": "Dermatology" },
            { "doctor_id": "doc-43", "name": "Dr. Nida Jai-ngam", "department": "Dermatology" }
        ];
        allAppointments = [
            { "apt_id": "apt-002", "user_id": currentUser.user_id, "doctor_id": "doc-24", "date": "2026-06-03T00:00:00Z", "symptom": "Headache", "status": "CONFIRMED" },
            { "apt_id": "apt-005", "user_id": currentUser.user_id, "doctor_id": "doc-31", "date": "2026-06-20T00:00:00Z", "symptom": "Flu symptoms", "status": "CONFIRMED" },
            { "apt_id": "apt-028", "user_id": currentUser.user_id, "doctor_id": "doc-43", "date": "2026-06-26T00:00:00Z", "symptom": "Vaccination", "status": "PENDING" }
        ];
    }
}

// ================= 4. UI & FILTER FUNCTIONS =================
function populateDepartments() {
    const select = document.getElementById('filterDept');
    if(!select) return;
    
    // ล้างข้อมูลเก่า
    select.innerHTML = '<option value="ALL">-- ทุกแผนก --</option>';
    
    // ดึงแผนกที่ไม่ซ้ำกันจาก allDoctors
    const depts = [...new Set(allDoctors.map(d => d.department))].sort();
    
    depts.forEach(dept => {
        const opt = document.createElement('option');
        opt.value = dept;
        opt.innerText = dept;
        select.appendChild(opt);
    });
}

function handleDeptChange() {
    const selectedDept = document.getElementById('filterDept').value;
    populateDoctors(selectedDept);
    renderCalendar(); 
}

function populateDoctors(dept) {
    const select = document.getElementById('filterDoc');
    if(!select) return;
    
    select.innerHTML = '<option value="ALL">-- แพทย์ทั้งหมด --</option>'; 
    
    // กรองแพทย์ตามแผนกที่เลือก (หรือแสดงทั้งหมดถ้าเลือก ALL)
    const filteredDocs = dept === 'ALL' 
        ? allDoctors 
        : allDoctors.filter(d => d.department === dept);
        
    filteredDocs.forEach(doc => {
        const opt = document.createElement('option');
        opt.value = doc.doctor_id;
        opt.innerText = doc.name;
        select.appendChild(opt);
    });
}

function changeMonth(step) {
    currentMonth += step;
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    } else if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    renderCalendar();
    
    const details = document.getElementById('appointmentDetails');
    if(details) details.classList.add('hidden'); 
}

// ================= 5. CORE CALENDAR RENDERING =================
function renderCalendar() {
    const monthDisplay = document.getElementById('monthDisplay');
    if(monthDisplay) monthDisplay.innerText = `${thaiMonths[currentMonth]} ${currentYear + 543}`;
    
    const grid = document.getElementById('calendarGrid');
    if(!grid) return;
    
    grid.innerHTML = ''; 

    const firstDay = new Date(currentYear, currentMonth, 1).getDay(); 
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    
    const docSelect = document.getElementById('filterDoc');
    const selectedDocId = docSelect ? docSelect.value : 'ALL';

    for (let i = 0; i < firstDay; i++) {
        const emptyCell = document.createElement('div');
        emptyCell.className = 'day-cell day-empty';
        grid.appendChild(emptyCell);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const cell = document.createElement('div');
        const monthStr = String(currentMonth + 1).padStart(2, '0');
        const dayStr = String(day).padStart(2, '0');
        const dateString = `${currentYear}-${monthStr}-${dayStr}T00:00:00Z`;

        const myAppt = allAppointments.find(a => 
            a.user_id === currentUser.user_id && 
            a.date === dateString && 
            a.status !== 'CANCELLED'
        );

        let docBusy = false;
        if (selectedDocId !== 'ALL') {
            docBusy = allAppointments.some(a => 
                a.doctor_id === selectedDocId && 
                a.user_id !== currentUser.user_id && 
                a.date === dateString && 
                a.status !== 'CANCELLED'
            );
        }

        cell.className = 'day-cell text-sm font-medium text-gray-700 border border-transparent hover:border-gray-200';
        cell.innerText = day;

        if (myAppt) {
            cell.classList.add('status-my-appt');
            cell.onclick = () => showAppointmentDetails(myAppt, dateString);
        } else if (docBusy) {
            cell.classList.add('status-doc-busy');
            cell.title = "แพทย์ท่านนี้ติดคิวแล้ว";
        } else {
            cell.onclick = () => {
                const details = document.getElementById('appointmentDetails');
                if(details) details.classList.add('hidden');
            };
        }
        grid.appendChild(cell);
    }
}

function showAppointmentDetails(appt, dateString) {
    const detailCard = document.getElementById('appointmentDetails');
    if(!detailCard) return;
    const doc = allDoctors.find(d => d.doctor_id === appt.doctor_id);
    const dObj = new Date(dateString);
    const formattedDate = dObj.toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    document.getElementById('detailDate').innerText = formattedDate;
    document.getElementById('detailDoctor').innerText = doc ? doc.name : 'Unknown Doctor';
    document.getElementById('detailDept').innerText = doc ? doc.department : '';
    document.getElementById('detailSymptom').innerText = `อาการ/สาเหตุ: ${appt.symptom}`;

    detailCard.classList.remove('hidden');
}