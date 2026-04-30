// sa.js - Logic for Student Affairs dynamic data management

// --- Initial Hardcoded Data for first run ---
const initialCounselling = [
    {
        id: 1,
        title: "Stress Management Workshop",
        date: "March 15, 2026",
        time: "4:00 PM - 5:30 PM",
        location: "Room 204, Academic Block",
        description: "Join our trained student counselors for an interactive session on managing academic stress and balancing extracurricular activities. Open to all years.",
        actionLink: "#",
        actionText: "Register Now",
        actionColor: "#5665c0"
    },
    {
        id: 2,
        title: "Career Guidance for Pre-Final Years",
        date: "March 20, 2026",
        time: "5:00 PM - 7:00 PM",
        location: "Main Auditorium",
        description: "Alumni and career advisors will be present to help 3rd-year students plan their internship strategies and career trajectories.",
        actionLink: "#",
        actionText: "Register Now",
        actionColor: "#5665c0"
    },
    {
        id: 3,
        title: "1-on-1 Personalized Counselling",
        date: "Ongoing",
        time: "By Appointment",
        location: "Counselling Center",
        description: "If you are facing personal, psychological, or academic difficulties, our resident counselor is available dynamically throughout the week.",
        actionLink: "#",
        actionText: "Book an Appointment",
        actionColor: "#28a745"
    }
];

const initialScholarships = [
    {
        id: 1,
        title: "Merit-Cum-Means Scholarship 2026",
        deadline: "March 30, 2026",
        targetAudience: "All B.Tech Students",
        description: "The MCM scholarship is awarded to meritorious students whose total family income is below the prescribed limit.",
        status: "open",
        actionLink: "https://scholarships.gov.in/",
        actionText: "Apply Now"
    },
    {
        id: 2,
        title: "Institute Gold Medal Endowment",
        deadline: "Feb 15, 2026",
        targetAudience: "Final Year Students",
        description: "Awarded to the best outgoing student of the batch based on academic performance and extracurricular involvement.",
        status: "review",
        actionLink: "https://www.iiitg.ac.in/medals",
        actionText: "View Details"
    },
    {
        id: 3,
        title: "Alumni Association Grant",
        deadline: "Dec 10, 2025",
        targetAudience: "Project Teams",
        description: "Financial assistance provided by the Alumni Association for innovative student projects and research.",
        status: "closed",
        actionLink: "",
        actionText: ""
    }
];

// --- Data Access Functions ---
function getCounsellingData() {
    let data = sessionStorage.getItem('counselling_sessions');
    if (!data) {
        sessionStorage.setItem('counselling_sessions', JSON.stringify(initialCounselling));
        return initialCounselling;
    }
    return JSON.parse(data);
}

function getScholarshipData() {
    let data = sessionStorage.getItem('scholarships_data');
    if (!data) {
        sessionStorage.setItem('scholarships_data', JSON.stringify(initialScholarships));
        return initialScholarships;
    }
    return JSON.parse(data);
}

function saveCounsellingData(data) {
    sessionStorage.setItem('counselling_sessions', JSON.stringify(data));
}

function saveScholarshipData(data) {
    sessionStorage.setItem('scholarships_data', JSON.stringify(data));
}

// --- Page Load Initializers ---
function initCounsellingPage() {
    let sessions = getCounsellingData();
    const container = document.getElementById("counsellingContainer");
    if (!container) return;

    let html = "";
    sessions.forEach(s => {
        let btnHtml = s.actionText ? `<a href="${s.actionLink}" class="btn" style="background-color: ${s.actionColor || '#5665c0'};">${s.actionText}</a>` : "";

        let metaHtml = "";
        if (s.date && s.date !== "Ongoing") metaHtml += `<span>🗓️ ${s.date}</span>`;
        if (s.time) metaHtml += `<span>⏰ ${s.time}</span>`;
        if (s.location) metaHtml += `<span>📍 ${s.location}</span>`;

        html += `
            <div class="card">
                <h3>${s.title}</h3>
                ${metaHtml ? `<div class="meta-info">${metaHtml}</div>` : ""}
                <p>${s.description}</p>
                ${btnHtml}
            </div>
        `;
    });

    container.innerHTML = html;
    checkSARole("counselling");
}

function initScholarshipPage() {
    let scholarships = getScholarshipData();
    const container = document.getElementById("scholarshipsContainer");
    if (!container) return;

    let role = sessionStorage.getItem("role");
    let isSA = (role === "SA" || role === "SA_OFFICE");

    let html = "";
    scholarships.forEach(s => {
        let btnHtml = s.actionText ? `<a href="${s.actionLink}" class="btn" target="_blank" rel="noopener noreferrer">${s.actionText}</a>` : "";
        let statusClass = s.status === "open" ? "open" : (s.status === "closed" ? "closed" : "review");
        let statusText = s.status === "open" ? "Applications Open" : (s.status === "closed" ? "Closed" : "Under Review");

        let adminControls = "";
        if (isSA) {
            adminControls = `
                <div style="margin-top: 15px; padding-top: 10px; border-top: 1px solid #eee;">
                    <button class="btn btn-warning" onclick="editScholarship(${s.id})" style="margin-right: 10px;">Edit</button>
                    <button class="btn btn-danger" onclick="deleteScholarship(${s.id})">Delete</button>
                </div>
            `;
        }

        html += `
            <div class="card">
                <div class="card-content">
                    <h3>${s.title}</h3>
                    <div class="meta-info">
                        <span>Deadline: ${s.deadline}</span>
                        <span>For: ${s.targetAudience}</span>
                    </div>
                    <p>${s.description}</p>
                    ${btnHtml}
                    ${adminControls}
                </div>
                <div class="status ${statusClass}">${statusText}</div>
            </div>
        `;
    });

    container.innerHTML = html;
    checkSARole("scholarship");
}

// --- Role Verification & Admin Tools ---
function checkSARole(pageType) {
    let role = sessionStorage.getItem("role");
    if (role === "SA" || role === "SA_OFFICE") {
        document.getElementById("saControls").style.display = "block";
        document.getElementById("saControls").innerHTML = `
            <div style="margin-bottom: 20px;">
                <button class="btn" style="background-color: #28a745;" onclick="toggleAddForm('${pageType}')">
                    + Add New Entry (Admin Only)
                </button>
            </div>
        `;
    }
}

function toggleAddForm(pageType, editData = null) {
    let role = sessionStorage.getItem("role");
    if (role !== "SA" && role !== "SA_OFFICE") return; // Security Check

    const controls = document.getElementById("saControls");
    const isEditing = editData !== null;
    const actionLabel = isEditing ? "Update Listing" : "Save Listing";
    const headerTitle = isEditing ? "Edit Entry" : "Create New Entry";

    let formHtml = "";
    if (pageType === "counselling") {
        formHtml = `
            <div class="card" style="border-left: 5px solid ${isEditing ? '#ffc107' : '#28a745'}; background-color: #f9fdfa;">
                <h3>${isEditing ? 'Edit Counselling Session' : 'Create New Counselling Session'}</h3>
                <div class="form-group" style="margin-bottom: 10px;">
                    <label style="display:block; font-weight:bold; margin-bottom: 5px;">Title</label>
                    <input type="text" id="newTitle" style="width: 100%; padding: 8px;" value="${isEditing ? editData.title : ''}" required>
                </div>
                <div style="display:flex; gap:10px; margin-bottom: 10px;">
                    <div style="flex:1;">
                        <label style="display:block; font-weight:bold; margin-bottom: 5px;">Date</label>
                        <input type="text" id="newDate" placeholder="e.g. April 10, 2026" style="width: 100%; padding: 8px;" value="${isEditing ? editData.date : ''}">
                    </div>
                    <div style="flex:1;">
                        <label style="display:block; font-weight:bold; margin-bottom: 5px;">Time</label>
                        <input type="text" id="newTime" placeholder="e.g. 5:00 PM - 6:00 PM" style="width: 100%; padding: 8px;" value="${isEditing ? editData.time : ''}">
                    </div>
                    <div style="flex:1;">
                        <label style="display:block; font-weight:bold; margin-bottom: 5px;">Location</label>
                        <input type="text" id="newLocation" placeholder="e.g. Main Auditorium" style="width: 100%; padding: 8px;" value="${isEditing ? editData.location : ''}">
                    </div>
                </div>
                <div class="form-group" style="margin-bottom: 10px;">
                    <label style="display:block; font-weight:bold; margin-bottom: 5px;">Description</label>
                    <textarea id="newDesc" style="width: 100%; height: 60px; padding: 8px;" required>${isEditing ? editData.description : ''}</textarea>
                </div>
                <button class="btn" style="background-color: ${isEditing ? '#ffc107' : '#28a745'}; color: ${isEditing ? 'black' : 'white'};" onclick="submitNewCounselling(${isEditing ? editData.id : 'null'})">${actionLabel}</button>
                <button class="btn" style="background-color: #6c757d;" onclick="checkSARole('counselling')">Cancel</button>
            </div>
        `;
    } else {
        formHtml = `
            <div class="card" style="border-left: 5px solid ${isEditing ? '#ffc107' : '#28a745'}; background-color: #f9fdfa;">
                <h3>${isEditing ? 'Edit Scholarship' : 'Create New Scholarship'}</h3>
                <div class="form-group" style="margin-bottom: 10px;">
                    <label style="display:block; font-weight:bold; margin-bottom: 5px;">Title</label>
                    <input type="text" id="newTitle" style="width: 100%; padding: 8px;" value="${isEditing ? editData.title : ''}" required>
                </div>
                <div style="display:flex; gap:10px; margin-bottom: 10px;">
                    <div style="flex:1;">
                        <label style="display:block; font-weight:bold; margin-bottom: 5px;">Deadline</label>
                        <input type="text" id="newDate" placeholder="e.g. April 30, 2026" style="width: 100%; padding: 8px;" value="${isEditing ? editData.deadline : ''}">
                    </div>
                    <div style="flex:1;">
                        <label style="display:block; font-weight:bold; margin-bottom: 5px;">Target Audience</label>
                        <input type="text" id="newAud" placeholder="e.g. All B.Tech Students" style="width: 100%; padding: 8px;" value="${isEditing ? editData.targetAudience : ''}">
                    </div>
                    <div style="flex:1;">
                        <label style="display:block; font-weight:bold; margin-bottom: 5px;">Status</label>
                        <select id="newStatus" style="width: 100%; padding: 8px;">
                            <option value="open" ${isEditing && editData.status === 'open' ? 'selected' : ''}>Open</option>
                            <option value="review" ${isEditing && editData.status === 'review' ? 'selected' : ''}>Under Review</option>
                            <option value="closed" ${isEditing && editData.status === 'closed' ? 'selected' : ''}>Closed</option>
                        </select>
                    </div>
                </div>
                <div class="form-group" style="margin-bottom: 10px;">
                    <label style="display:block; font-weight:bold; margin-bottom: 5px;">Official Application Link</label>
                    <input type="url" id="newActionLink" placeholder="e.g. https://scholarships.gov.in/" style="width: 100%; padding: 8px;" value="${isEditing ? editData.actionLink : ''}">
                </div>
                <div class="form-group" style="margin-bottom: 10px;">
                    <label style="display:block; font-weight:bold; margin-bottom: 5px;">Description</label>
                    <textarea id="newDesc" style="width: 100%; height: 60px; padding: 8px;" required>${isEditing ? editData.description : ''}</textarea>
                </div>
                <button class="btn" style="background-color: ${isEditing ? '#ffc107' : '#28a745'}; color: ${isEditing ? 'black' : 'white'};" onclick="submitNewScholarship(${isEditing ? editData.id : 'null'})">${actionLabel}</button>
                <button class="btn" style="background-color: #6c757d;" onclick="checkSARole('scholarship')">Cancel</button>
            </div>
        `;
    }

    controls.innerHTML = formHtml;
}

function submitNewCounselling() {
    let title = document.getElementById("newTitle").value;
    let data = getCounsellingData();
    data.unshift({
        id: Date.now(),
        title: title,
        date: document.getElementById("newDate").value,
        time: document.getElementById("newTime").value,
        location: document.getElementById("newLocation").value,
        description: document.getElementById("newDesc").value,
        actionLink: "#",
        actionText: "Register Now",
        actionColor: "#5665c0"
    });
    saveCounsellingData(data);
    initCounsellingPage();
}

function submitNewScholarship(editId = null) {
    let title = document.getElementById("newTitle").value;
    let deadline = document.getElementById("newDate").value;
    let targetAudience = document.getElementById("newAud").value;
    let status = document.getElementById("newStatus").value;
    let actionLink = document.getElementById("newActionLink").value;
    let description = document.getElementById("newDesc").value;

    if (!title || !description) {
        alert("Title and Description are required");
        return;
    }

    let data = getScholarshipData();

    if (editId) {
        // Editing existing
        let index = data.findIndex(s => s.id === editId);
        if (index !== -1) {
            data[index].title = title;
            data[index].deadline = deadline;
            data[index].targetAudience = targetAudience;
            data[index].status = status;
            data[index].actionLink = actionLink || "#";
            data[index].description = description;
            data[index].actionText = data[index].actionText || "Apply Now"; // keep existing text if present
        }
    } else {
        // Adding new
        data.unshift({
            id: Date.now(),
            title: title,
            deadline: deadline,
            targetAudience: targetAudience,
            status: status,
            description: description,
            actionLink: actionLink || "#",
            actionText: "Apply Now"
        });
    }

    saveScholarshipData(data);
    initScholarshipPage();
}

function editScholarship(id) {
    let rawData = getScholarshipData();
    let scholarshipData = rawData.find(s => s.id === id);
    if (!scholarshipData) return;

    toggleAddForm('scholarship', scholarshipData);
    // Scroll to the controls so admin can see the edit form easily
    document.getElementById("saControls").scrollIntoView({ behavior: 'smooth' });
}

function deleteScholarship(id) {
    if (!confirm("Are you sure you want to delete this scholarship?")) return;

    let data = getScholarshipData();
    data = data.filter(s => s.id !== id);
    saveScholarshipData(data);
    initScholarshipPage();
}
