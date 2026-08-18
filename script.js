const state = {
  studentId: localStorage.getItem("cvStudentId") || "",
  currentPage: "dashboard"
};

function studentLabel() {
  return state.studentId || "Student";
}

const defaultFeedback = [
  {
    course: "Database Management Systems",
    faculty: "Dr. Neha Kapoor",
    rating: 5,
    comment: "Excellent explanations and well-structured practical sessions.",
    date: "18 Aug 2026"
  },
  {
    course: "Design & Analysis of Algorithms",
    faculty: "Prof. Rahul Mehta",
    rating: 4,
    comment: "Good examples. More problem-solving time would be helpful.",
    date: "12 Aug 2026"
  }
];

function getFeedback() {
  try {
    const saved = JSON.parse(localStorage.getItem("cvFeedback"));
    return Array.isArray(saved) ? saved : defaultFeedback;
  } catch {
    return defaultFeedback;
  }
}

function saveFeedback(list) {
  localStorage.setItem("cvFeedback", JSON.stringify(list));
}

function $(id) {
  return document.getElementById(id);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[char]));
}

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.add("hidden"), 2500);
}

function openPortal() {
  $("loginScreen").classList.add("hidden");
  $("portalScreen").classList.remove("hidden");
  $("sideStudentId").textContent = state.studentId;
  $("topStudentId").textContent = state.studentId;
  document.querySelectorAll(".student-display").forEach(el => el.textContent = state.studentId);
  renderPage("dashboard");
}

function logout() {
  $("portalScreen").classList.add("hidden");
  $("loginScreen").classList.remove("hidden");
  $("password").value = "";
  closeMobileMenu();
  showToast("You have been logged out.");
}

function closeMobileMenu() {
  $("sidebar").classList.remove("open");
  $("mobileOverlay").classList.add("hidden");
}

function openMobileMenu() {
  $("sidebar").classList.add("open");
  $("mobileOverlay").classList.remove("hidden");
}

function renderPage(page) {
  state.currentPage = page;
  closeMobileMenu();

  document.querySelectorAll(".nav-item").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.page === page);
  });

  const titles = {
    dashboard: "Student Dashboard",
    feedback: "Give Feedback",
    history: "Previous Feedback",
    confirmation: "Submission Complete"
  };
  $("topbarTitle").textContent = titles[page] || "Student Dashboard";

  if (page === "dashboard") renderDashboard();
  if (page === "feedback") renderFeedbackForm();
  if (page === "history") renderHistory();
  if (page === "confirmation") renderConfirmation();
}

function renderDashboard() {
  const feedback = getFeedback();
  const average = feedback.length
    ? (feedback.reduce((sum, item) => sum + Number(item.rating), 0) / feedback.length).toFixed(1)
    : "0.0";
  const courses = new Set(feedback.map(item => item.course)).size;

  $("pageContent").innerHTML = `
    <section class="content">
      <div class="page-head">
        <div>
          <h1>Good morning, ${escapeHtml(studentLabel())} 👋</h1>
          <p>Share your experience and help improve your learning environment.</p>
        </div>
      </div>

      <div class="stats-grid">
        <article class="stat-card">
          <div class="stat-head">Feedback Submitted <span class="stat-icon">✎</span></div>
          <strong class="stat-number">${feedback.length}</strong>
        </article>
        <article class="stat-card">
          <div class="stat-head">Average Rating <span class="stat-icon">★</span></div>
          <strong class="stat-number">${average}</strong>
        </article>
        <article class="stat-card">
          <div class="stat-head">Courses Covered <span class="stat-icon">▣</span></div>
          <strong class="stat-number">${courses}</strong>
        </article>
        <article class="stat-card">
          <div class="stat-head">Portal Status <span class="stat-icon">✓</span></div>
          <strong class="stat-number" style="font-size:20px;color:var(--green);margin-top:14px">Active</strong>
        </article>
      </div>

      <div class="dashboard-grid">
        <article class="card action-card">
          <div>
            <h3>Have feedback to share?</h3>
            <p class="muted">Your feedback helps faculty and departments improve the student experience.</p>
          </div>
          <button class="btn btn-primary" id="dashboardFeedbackBtn">Give Feedback →</button>
        </article>

        <article class="card">
          <h3>Recent activity</h3>
          <div class="activity-list">
            ${feedback.slice(0, 3).map(item => `
              <div class="activity">
                <div>
                  <b>${escapeHtml(item.course)}</b>
                  <small>${escapeHtml(item.faculty)}</small>
                </div>
                <span class="badge badge-green">Submitted</span>
              </div>
            `).join("")}
          </div>
        </article>
      </div>
    </section>
  `;

  $("dashboardFeedbackBtn").addEventListener("click", () => renderPage("feedback"));
}

function renderFeedbackForm() {
  $("pageContent").innerHTML = `
    <section class="content">
      <div class="page-head">
        <div>
          <h1>Course Feedback</h1>
          <p>Tell us about your learning experience. Your responses are valuable.</p>
        </div>
      </div>

      <article class="card form-card">
        <form id="feedbackForm" novalidate>
          <div class="form-grid">
            <div class="form-group">
              <label for="course">Course / Subject *</label>
              <select id="course">
                <option value="">Select a course</option>
                <option>Database Management Systems</option>
                <option>Design & Analysis of Algorithms</option>
                <option>Web Technologies</option>
                <option>Operating Systems</option>
                <option>Computer Networks</option>
                <option>Software Engineering</option>
              </select>
              <small class="field-error" id="courseError"></small>
            </div>

            <div class="form-group">
              <label for="faculty">Faculty Name *</label>
              <select id="faculty">
                <option value="">Select faculty</option>
                <option>Dr. Neha Kapoor</option>
                <option>Prof. Rahul Mehta</option>
                <option>Dr. Priya Sharma</option>
                <option>Prof. Amit Verma</option>
                <option>Dr. Rohan Gupta</option>
              </select>
              <small class="field-error" id="facultyError"></small>
            </div>

            <div class="form-group full">
              <label>Overall Rating *</label>
              <div class="rating-options">
                ${[1,2,3,4,5].map(n => `
                  <input type="radio" name="rating" id="rating${n}" value="${n}">
                  <label for="rating${n}">${n} ★</label>
                `).join("")}
              </div>
              <small class="field-error" id="ratingError"></small>
            </div>

            <div class="form-group full">
              <label for="comment">Feedback / Comments *</label>
              <textarea id="comment" maxlength="500" placeholder="Share what went well and what could be improved..."></textarea>
              <small class="field-error" id="commentError"></small>
            </div>
          </div>

          <div class="form-actions">
            <button type="button" class="btn btn-secondary" id="cancelFeedback">Cancel</button>
            <button type="submit" class="btn btn-primary">Submit Feedback ✓</button>
          </div>
        </form>
      </article>
    </section>
  `;

  $("cancelFeedback").addEventListener("click", () => renderPage("dashboard"));
  $("feedbackForm").addEventListener("submit", submitFeedback);
}

function submitFeedback(event) {
  event.preventDefault();

  const course = $("course").value;
  const faculty = $("faculty").value;
  const ratingElement = document.querySelector('input[name="rating"]:checked');
  const comment = $("comment").value.trim();

  $("courseError").textContent = course ? "" : "Please select a course.";
  $("facultyError").textContent = faculty ? "" : "Please select a faculty member.";
  $("ratingError").textContent = ratingElement ? "" : "Please select a rating.";
  $("commentError").textContent = comment ? "" : "Please enter your feedback.";

  if (!course || !faculty || !ratingElement || !comment) {
    showToast("Please complete all required fields.");
    return;
  }

  const item = {
    course,
    faculty,
    rating: Number(ratingElement.value),
    comment,
    date: new Date().toLocaleDateString("en-GB", {
      day: "2-digit", month: "short", year: "numeric"
    })
  };

  const feedback = getFeedback();
  feedback.unshift(item);
  saveFeedback(feedback);
  localStorage.setItem("cvLastFeedback", JSON.stringify(item));
  renderPage("confirmation");
}

function renderConfirmation() {
  let item;
  try {
    item = JSON.parse(localStorage.getItem("cvLastFeedback"));
  } catch {
    item = null;
  }

  if (!item) {
    renderPage("dashboard");
    return;
  }

  $("pageContent").innerHTML = `
    <section class="content">
      <div class="confirm-wrap">
        <article class="card confirmation">
          <div class="success-icon">✓</div>
          <h2>Feedback submitted successfully.</h2>
          <p>Thank you for taking the time to share your experience. Your feedback has been recorded successfully.</p>

          <div class="summary">
            <div class="summary-row"><span>Course</span><strong>${escapeHtml(item.course)}</strong></div>
            <div class="summary-row"><span>Faculty</span><strong>${escapeHtml(item.faculty)}</strong></div>
            <div class="summary-row"><span>Rating</span><strong>${item.rating} / 5 ★</strong></div>
          </div>

          <button class="btn btn-primary" id="returnDashboard">Return to Dashboard</button>
        </article>
      </div>
    </section>
  `;

  $("returnDashboard").addEventListener("click", () => renderPage("dashboard"));
}

function renderHistory() {
  const feedback = getFeedback();

  $("pageContent").innerHTML = `
    <section class="content">
      <div class="page-head">
        <div>
          <h1>Previous Feedback</h1>
          <p>Review feedback you have submitted through the portal.</p>
        </div>
        <button class="btn btn-primary" id="newFeedbackBtn">+ New Feedback</button>
      </div>

      <div class="history-list">
        ${feedback.length ? feedback.map(item => `
          <article class="card feedback-card">
            <div class="feedback-left">
              <h3>${escapeHtml(item.course)}</h3>
              <div class="feedback-meta">${escapeHtml(item.faculty)} · ${escapeHtml(item.date)}</div>
              <div class="feedback-comment">${escapeHtml(item.comment)}</div>
            </div>
            <div class="right">
              <div class="stars">${"★".repeat(item.rating)}<span style="color:#d0d5dd">${"★".repeat(5-item.rating)}</span></div>
              <span class="badge badge-green">Submitted</span>
            </div>
          </article>
        `).join("") : `
          <article class="card empty-state">
            <div class="empty-icon">📝</div>
            <strong>No feedback submitted yet.</strong>
          </article>
        `}
      </div>
    </section>
  `;

  $("newFeedbackBtn").addEventListener("click", () => renderPage("feedback"));
}

function validateLogin() {
  const id = $("studentId").value.trim().toUpperCase();
  const password = $("password").value;

  $("studentIdError").textContent = "";
  $("passwordError").textContent = "";

  let valid = true;

  if (!id) {
    $("studentIdError").textContent = "Student ID is required.";
    valid = false;
  }

  if (!password) {
    $("passwordError").textContent = "Password is required.";
    valid = false;
  }

  if (!valid) return;

  if (!id || !password) {
    showToast("Please enter your Student ID and password.");
    return;
  }

  state.studentId = id;
  localStorage.setItem("cvStudentId", id);
  openPortal();
}

document.addEventListener("DOMContentLoaded", () => {
  $("loginForm").addEventListener("submit", event => {
    event.preventDefault();
    validateLogin();
  });

  $("passwordToggle").addEventListener("click", () => {
    const input = $("password");
    const showing = input.type === "text";
    input.type = showing ? "password" : "text";
    $("passwordToggle").textContent = showing ? "Show" : "Hide";
    $("passwordToggle").setAttribute("aria-label", showing ? "Show password" : "Hide password");
  });

  document.querySelectorAll(".nav-item").forEach(button => {
    button.addEventListener("click", () => renderPage(button.dataset.page));
  });

  $("logoutBtn").addEventListener("click", logout);
  $("menuBtn").addEventListener("click", openMobileMenu);
  $("mobileOverlay").addEventListener("click", closeMobileMenu);
});
