/* Grade 10 Grade Management (front-end only)
   - Stores data in localStorage
   - Supports: student login, teacher login, enroll/edit students, encode grades, compute averages/status
*/

const STORAGE_KEY = "g10_gms_v1";
const SESSION_KEY = "g10_gms_session_v1";

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) return JSON.parse(raw);
  const seed = seedState();
  saveState(seed);
  return seed;
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function seedState() {
  return {
    meta: {
      schoolYear: "2026-2027",
      gradeLevel: "Grade 10",
      sections: ["Section 10-A", "Section 10-B"],
      subjects: [
        { key: "mathematics", name: "Mathematics", icon: "fa-calculator" },
        { key: "science", name: "Science", icon: "fa-flask" },
        { key: "english", name: "English", icon: "fa-book" },
        { key: "filipino", name: "Filipino", icon: "fa-comments" },
        { key: "ap", name: "Araling Panlipunan", icon: "fa-landmark" },
        { key: "pe", name: "PE", icon: "fa-person-running" },
        { key: "tle", name: "TLE", icon: "fa-laptop" },
        { key: "mapeh", name: "MAPEH", icon: "fa-paintbrush" },
      ],
      quarters: ["Q1", "Q2", "Q3", "Q4"],
    },
    auth: {
      teacher: {
        id: "teacher",
        password: "teacher123",
        name: "Mrs. Sarah Chen",
      },
    },
    students: [
      {
        id: "STU001",
        fullName: "Alice Johnson",
        email: "alice@email.com",
        section: "Section 10-A",
        yearLevel: "Grade 10",
        password: "JOHNSONA",
        academicStatus: "With Honors",
      },
      {
        id: "STU002",
        fullName: "Bob Johnson",
        email: "bob@email.com",
        section: "Section 10-A",
        yearLevel: "Grade 10",
        password: "JOHNSONB",
        academicStatus: "Active",
      },
    ],
    grades: {
      STU001: {
        mathematics: { Q1: 92, Q2: 88, Q3: 95, Q4: 91 },
        science: { Q1: 87, Q2: 90, Q3: 83, Q4: 89 },
        english: { Q1: 94, Q2: 92, Q3: 96, Q4: 93 },
        filipino: { Q1: 88, Q2: 85, Q3: 87, Q4: 86 },
        ap: { Q1: 90, Q2: 91, Q3: 88, Q4: 89 },
        pe: { Q1: 95, Q2: 93, Q3: 97, Q4: 96 },
        tle: { Q1: 98, Q2: 97, Q3: 99, Q4: 98 },
        mapeh: { Q1: 91, Q2: 89, Q3: 92, Q4: 92 },
      },
    },
    outcomes: {},
  };
}

function setSession(session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function getSession() {
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

function clampGrade(n) {
  if (n == null || Number.isNaN(n)) return null;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function average(nums) {
  const valid = nums.filter((n) => typeof n === "number" && !Number.isNaN(n));
  if (!valid.length) return null;
  const sum = valid.reduce((a, b) => a + b, 0);
  return sum / valid.length;
}

function format1(n) {
  if (n == null) return "—";
  return (Math.round(n * 10) / 10).toFixed(1);
}

function format0(n) {
  if (n == null) return "—";
  return String(Math.round(n));
}

function gradeDescriptor(avg) {
  if (avg == null) return { label: "No Data", badge: "badge-yellow" };
  if (avg >= 90) return { label: "Outstanding", badge: "badge-green" };
  if (avg >= 85) return { label: "Very Satisfactory", badge: "badge-blue" };
  if (avg >= 80) return { label: "Satisfactory", badge: "badge-yellow" };
  if (avg >= 75) return { label: "Fairly Satisfactory", badge: "badge-orange" };
  return { label: "Did Not Meet", badge: "badge-red" };
}

function initials(fullName) {
  const parts = String(fullName || "").trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] || "S";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

function enrollPasswordFromName(fullName) {
  const parts = String(fullName || "")
    .trim()
    .split(/\s+/)
    .map((p) => p.replace(/[^a-zA-Z]/g, ""))
    .filter(Boolean);

  if (!parts.length) return "";
  if (parts.length === 1) return parts[0];

  const first = parts[0];
  const last = parts[parts.length - 1];
  const middle = parts.length >= 3 ? parts[1] : "";

  const fi = first[0] || "";
  const mi = middle ? middle[0] : "";

  const lastPretty = last ? last[0].toUpperCase() + last.slice(1).toLowerCase() : "";
  return `${lastPretty}${fi.toUpperCase()}${mi.toUpperCase()}`;
}

function getStudentById(state, id) {
  return state.students.find((s) => s.id.toUpperCase() === String(id).toUpperCase()) || null;
}

function ensureGradesObj(state, studentId) {
  if (!state.grades[studentId]) state.grades[studentId] = {};
  return state.grades[studentId];
}

function ensureOutcomesObj(state, studentId) {
  if (!state.outcomes) state.outcomes = {};
  if (!state.outcomes[studentId]) state.outcomes[studentId] = {};
  return state.outcomes[studentId];
}

function computeStudentSummary(state, studentId) {
  const g = state.grades[studentId] || {};
  const { subjects, quarters } = state.meta;

  const subjectAverages = subjects.map((subj) => {
    const qs = quarters.map((q) => (g[subj.key] ? g[subj.key][q] : null)).map((n) => (typeof n === "number" ? n : null));
    return average(qs);
  });

  const generalAverage = average(subjectAverages);
  const qAverages = quarters.map((q) => {
    const perSubject = subjects.map((subj) => (g[subj.key] ? g[subj.key][q] : null)).map((n) => (typeof n === "number" ? n : null));
    return average(perSubject);
  });

  const bestQuarter = qAverages.reduce(
    (best, val, idx) => {
      if (val == null) return best;
      if (best.value == null || val > best.value) return { value: val, quarter: quarters[idx] };
      return best;
    },
    { value: null, quarter: "—" }
  );

  const descriptor = gradeDescriptor(generalAverage);

  return {
    generalAverage,
    qAverages,
    bestQuarter,
    descriptor,
  };
}

function goto(page) {
  window.location.href = page;
}

// ---------- Login page ----------
function initLoginPage() {
  const loginForm = document.getElementById("loginForm");
  if (!loginForm) return;

  const studentBtn = document.getElementById("roleStudentBtn");
  const teacherBtn = document.getElementById("roleTeacherBtn");
  const idLabel = document.getElementById("idLabel");
  const loginId = document.getElementById("loginId");
  const loginPassword = document.getElementById("loginPassword");
  const togglePasswordBtn = document.getElementById("togglePasswordBtn");
  const errorEl = document.getElementById("loginError");

  let role = "student";

  function setRole(nextRole) {
    role = nextRole;
    if (role === "student") {
      studentBtn.classList.add("active");
      teacherBtn.classList.remove("active");
      idLabel.textContent = "Student ID";
      loginId.placeholder = "e.g STU001";
      loginId.value = loginId.value || "STU001";
    } else {
      teacherBtn.classList.add("active");
      studentBtn.classList.remove("active");
      idLabel.textContent = "Teacher Username";
      loginId.placeholder = "e.g teacher";
      loginId.value = loginId.value || "teacher";
    }
    errorEl.textContent = "";
  }

  studentBtn.addEventListener("click", () => setRole("student"));
  teacherBtn.addEventListener("click", () => setRole("teacher"));

  togglePasswordBtn?.addEventListener("click", () => {
    const isPassword = loginPassword.type === "password";
    loginPassword.type = isPassword ? "text" : "password";
    togglePasswordBtn.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
  });

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    errorEl.textContent = "";

    const state = loadState();
    const id = String(loginId.value || "").trim();
    const pw = String(loginPassword.value || "").trim();

    if (role === "teacher") {
      if (id === state.auth.teacher.id && pw === state.auth.teacher.password) {
        setSession({ role: "teacher", id: state.auth.teacher.id, at: Date.now() });
        goto("teacherdashboard.html");
        return;
      }
      errorEl.textContent = "Invalid teacher username or password.";
      return;
    }

    const student = getStudentById(state, id);
    if (!student || student.password !== pw) {
      errorEl.textContent = "Invalid student ID or password.";
      return;
    }
    setSession({ role: "student", id: student.id, at: Date.now() });
    goto("gradeboardstudent.html");
  });

  setRole("student");
}

// ---------- Student dashboard ----------
function initStudentDashboard() {
  const marker = document.querySelector("[data-page='student-dashboard']");
  if (!marker) return;

  const session = getSession();
  if (!session || session.role !== "student") {
    goto("loginpage.html");
    return;
  }

  const state = loadState();
  const student = getStudentById(state, session.id);
  if (!student) {
    clearSession();
    goto("loginpage.html");
    return;
  }

  const summary = computeStudentSummary(state, student.id);
  const { subjects, quarters } = state.meta;
  const g = state.grades[student.id] || {};

  // header
  const avatarEl = document.getElementById("studentAvatar");
  const nameEl = document.getElementById("studentName");
  const metaEl = document.getElementById("studentMeta");
  const gaEl = document.getElementById("generalAverage");
  const statusEl = document.getElementById("overallStatus");

  if (avatarEl) avatarEl.textContent = initials(student.fullName);
  if (nameEl) nameEl.textContent = student.fullName;
  if (metaEl) metaEl.textContent = `${student.id} • ${student.yearLevel} • ${student.section}`;
  if (gaEl) gaEl.textContent = format1(summary.generalAverage);
  if (statusEl) statusEl.textContent = summary.descriptor.label;

  // profile card
  const profileId = document.getElementById("profileId");
  const profileSection = document.getElementById("profileSection");
  const profileYear = document.getElementById("profileYear");
  const profileEmail = document.getElementById("profileEmail");
  if (profileId) profileId.textContent = student.id;
  if (profileSection) profileSection.textContent = student.section;
  if (profileYear) profileYear.textContent = student.yearLevel;
  if (profileEmail) profileEmail.textContent = student.email || "—";

  // subjects table
  const rowsEl = document.getElementById("subjectsRows");
  if (rowsEl) {
    rowsEl.innerHTML = "";
    subjects.forEach((subj) => {
      const tr = document.createElement("div");
      tr.className = "table-row";

      const subjEl = document.createElement("div");
      subjEl.className = "subject";
      subjEl.innerHTML = `<i class="fa-solid ${subj.icon}"></i> ${subj.name}`;
      tr.appendChild(subjEl);

      const qVals = quarters.map((q) => (g[subj.key] ? g[subj.key][q] : null)).map((n) => (typeof n === "number" ? n : null));
      qVals.forEach((val, idx) => {
        const cell = document.createElement("div");
        if (idx === 0) cell.className = "q1";
        cell.textContent = format0(val);
        tr.appendChild(cell);
      });

      const avgEl = document.createElement("div");
      avgEl.className = "avg";
      avgEl.textContent = format1(average(qVals));
      tr.appendChild(avgEl);

      rowsEl.appendChild(tr);
    });
  }

  // performance overview
  const qValsEl = document.getElementById("quarterValues");
  const barsEl = document.getElementById("quarterBars");
  const overallGpaEl = document.getElementById("overallGpa");
  const bestGpaEl = document.getElementById("bestGpa");
  const thisQuarterEl = document.getElementById("thisQuarterGpa");

  const qAverages = summary.qAverages;
  const lastQ = qAverages[qAverages.length - 1];
  const best = summary.bestQuarter.value;
  const bestQuarter = summary.bestQuarter.quarter;

  if (qValsEl) {
    qValsEl.innerHTML = "";
    qAverages.forEach((v) => {
      const d = document.createElement("div");
      d.textContent = format0(v);
      qValsEl.appendChild(d);
    });
  }

  if (barsEl) {
    barsEl.innerHTML = "";
    const max = Math.max(...qAverages.map((v) => (v == null ? 0 : v)), 1);
    const bestIdx = Math.max(
      0,
      state.meta.quarters.findIndex((q) => q === bestQuarter)
    );
    const currentIdx = Math.max(0, qAverages.length - 1);
    qAverages.forEach((v) => {
      const bar = document.createElement("div");
      bar.className = "bar";
      if (v != null && best != null && bestIdx >= 0 && bar && qAverages[bestIdx] === v) bar.classList.add("best");
      if (v != null && bar && qAverages[currentIdx] === v) bar.classList.add("active");
      const ratio = v == null ? 0 : v / max;
      bar.style.height = `${Math.max(20, Math.round(70 * ratio))}px`;
      barsEl.appendChild(bar);
    });
  }

  if (overallGpaEl) overallGpaEl.textContent = format1(summary.generalAverage);
  if (bestGpaEl) bestGpaEl.textContent = best == null ? "—" : `${format1(best)} (${bestQuarter})`;
  if (thisQuarterEl) thisQuarterEl.textContent = format1(lastQ);

  // logout
  const logoutBtn = document.getElementById("logoutBtn");
  logoutBtn?.addEventListener("click", () => {
    clearSession();
    goto("loginpage.html");
  });
}

// ---------- Teacher dashboard ----------
function initTeacherDashboard() {
  const marker = document.querySelector("[data-page='teacher-dashboard']");
  if (!marker) return;

  const session = getSession();
  if (!session || session.role !== "teacher") {
    goto("loginpage.html");
    return;
  }

  const state = loadState();
  if (!state.outcomes) state.outcomes = {};

  const teacherNameEl = document.getElementById("teacherName");
  if (teacherNameEl) teacherNameEl.textContent = state.auth.teacher.name;

  const sectionSelect = document.getElementById("sectionFilter");
  const searchInput = document.getElementById("studentSearch");
  const studentsTbody = document.getElementById("studentsTbody");
  const statsStudents = document.getElementById("statsStudents");
  const statsAverage = document.getElementById("statsAverage");
  const statsPassing = document.getElementById("statsPassing");

  const openSubjectTeacherBtn = document.getElementById("openSubjectTeacherBtn");

  const enrollOpenBtn = document.getElementById("openEnrollBtn");
  const enrollModal = document.getElementById("enrollModal");
  const enrollForm = document.getElementById("enrollForm");
  const enrollCancelBtn = document.getElementById("enrollCancelBtn");
  const enrollCancelBtn2 = document.getElementById("enrollCancelBtn2");

  const editModal = document.getElementById("editModal");
  const editForm = document.getElementById("editForm");
  const editCancelBtn = document.getElementById("editCancelBtn");
  const editCancelBtn2 = document.getElementById("editCancelBtn2");

  const encodeModal = document.getElementById("encodeModal");
  const encodeCancelBtn = document.getElementById("encodeCancelBtn");
  const encodeCancelBtn2 = document.getElementById("encodeCancelBtn2");
  const encodeStudentName = document.getElementById("encodeStudentName");
  const encodeStudentId = document.getElementById("encodeStudentId");
  const encodeSubjectSelect = document.getElementById("encodeSubject");
  const encodeQuarterSelect = document.getElementById("encodeQuarter");
  const encodeGradeInput = document.getElementById("encodeGrade");
  const encodeSaveBtn = document.getElementById("encodeSaveBtn");

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }

  function openModal(modal) {
    if (!modal) return;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  }

  function wireBackdrop(modal) {
    if (!modal) return;
    const backdrop = modal.querySelector(".modal-backdrop");
    backdrop?.addEventListener("click", () => closeModal(modal));
  }

  function currentSection() {
    return sectionSelect?.value || "all";
  }

  function currentSearch() {
    return String(searchInput?.value || "").trim().toLowerCase();
  }

  function listStudentsFiltered() {
    const sec = currentSection();
    const q = currentSearch();
    return state.students
      .filter((s) => (sec === "all" ? true : s.section === sec))
      .filter((s) => {
        if (!q) return true;
        return (
          s.fullName.toLowerCase().includes(q) ||
          s.id.toLowerCase().includes(q) ||
          (s.email || "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.id.localeCompare(b.id));
  }

  function computeSectionStats(students) {
    const avgs = students.map((s) => computeStudentSummary(state, s.id).generalAverage).filter((n) => typeof n === "number");
    const sectionAverage = average(avgs);
    const passing = students.filter((s) => {
      const ga = computeStudentSummary(state, s.id).generalAverage;
      return typeof ga === "number" ? ga >= 75 : false;
    }).length;
    return { count: students.length, sectionAverage, passing };
  }

  function render() {
    const list = listStudentsFiltered();
    const stats = computeSectionStats(list);

    if (statsStudents) statsStudents.textContent = String(stats.count);
    if (statsAverage) statsAverage.textContent = format1(stats.sectionAverage);
    if (statsPassing) statsPassing.textContent = `${stats.passing}/${stats.count}`;

    if (!studentsTbody) return;
    studentsTbody.innerHTML = "";

    list.forEach((s) => {
      const summary = computeStudentSummary(state, s.id);
      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td>
          <div class="student-cell">
            <div class="avatar-sm">${initials(s.fullName)}</div>
            <div>
              <div class="student-name">${s.fullName}</div>
              <div class="student-sub">${s.id}</div>
            </div>
          </div>
        </td>
        <td>${s.id}</td>
        <td>${s.section}</td>
        <td>${s.yearLevel}</td>
        <td>${format1(summary.generalAverage)}</td>
        <td><span class="pill ${summary.descriptor.badge}">${summary.descriptor.label}</span></td>
        <td class="actions">
          <button class="btn-icon" data-action="encode" data-id="${s.id}" title="Encode grade"><i class="fa-solid fa-pen-to-square"></i></button>
          <button class="btn-icon" data-action="edit" data-id="${s.id}" title="Edit student"><i class="fa-solid fa-user-pen"></i></button>
          <button class="btn-icon danger" data-action="delete" data-id="${s.id}" title="Delete student"><i class="fa-solid fa-trash"></i></button>
        </td>
      `;

      studentsTbody.appendChild(tr);
    });
  }

  // populate filters
  if (sectionSelect) {
    sectionSelect.innerHTML = `<option value="all">All Sections</option>` + state.meta.sections.map((s) => `<option value="${s}">${s}</option>`).join("");
  }

  if (encodeSubjectSelect) {
    encodeSubjectSelect.innerHTML = state.meta.subjects.map((s) => `<option value="${s.key}">${s.name}</option>`).join("");
  }
  if (encodeQuarterSelect) {
    encodeQuarterSelect.innerHTML = state.meta.quarters.map((q) => `<option value="${q}">${q}</option>`).join("");
  }

  sectionSelect?.addEventListener("change", render);
  searchInput?.addEventListener("input", render);

  openSubjectTeacherBtn?.addEventListener("click", () => {
    goto("subjectteacherdashboard.html");
  });

  // enroll
  wireBackdrop(enrollModal);
  wireBackdrop(editModal);
  wireBackdrop(encodeModal);
  enrollOpenBtn?.addEventListener("click", () => openModal(enrollModal));
  enrollCancelBtn?.addEventListener("click", () => closeModal(enrollModal));
  enrollCancelBtn2?.addEventListener("click", () => closeModal(enrollModal));

  const enrollNameInput = enrollForm?.elements?.["fullName"];
  const enrollPasswordInput = enrollForm?.elements?.["password"];
  function syncEnrollPassword() {
    if (!enrollNameInput || !enrollPasswordInput) return;
    enrollPasswordInput.value = enrollPasswordFromName(enrollNameInput.value);
  }
  enrollNameInput?.addEventListener("input", syncEnrollPassword);
  enrollOpenBtn?.addEventListener("click", () => {
    setTimeout(syncEnrollPassword, 0);
  });

  enrollForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(enrollForm);
    const fullName = String(fd.get("fullName") || "").trim();
    const email = String(fd.get("email") || "").trim();
    const section = String(fd.get("section") || "").trim();
    const yearLevel = String(fd.get("yearLevel") || "").trim();
    const password = enrollPasswordFromName(fullName);

    const nextId = String(fd.get("studentId") || "").trim().toUpperCase();
    const id = nextId || `STU${String(state.students.length + 1).padStart(3, "0")}`;

    if (!fullName || !section || !yearLevel || !password) return;
    if (getStudentById(state, id)) return;

    state.students.push({
      id,
      fullName,
      email,
      section,
      yearLevel,
      password,
      academicStatus: "Active",
    });
    ensureGradesObj(state, id);
    saveState(state);
    enrollForm.reset();
    closeModal(enrollModal);
    render();
  });

  // table actions (edit / delete / encode)
  studentsTbody?.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const action = btn.getAttribute("data-action");
    const id = btn.getAttribute("data-id");
    if (!action || !id) return;

    if (action === "delete") {
      const idx = state.students.findIndex((s) => s.id === id);
      if (idx >= 0 && window.confirm(`Delete ${id}?`)) {
        state.students.splice(idx, 1);
        delete state.grades[id];
        saveState(state);
        render();
      }
      return;
    }

    if (action === "edit") {
      const s = getStudentById(state, id);
      if (!s) return;
      editForm.elements["studentId"].value = s.id;
      editForm.elements["fullName"].value = s.fullName;
      editForm.elements["email"].value = s.email || "";
      editForm.elements["section"].value = s.section;
      editForm.elements["yearLevel"].value = s.yearLevel;
      editForm.elements["password"].value = s.password;
      editForm.elements["academicStatus"].value = s.academicStatus || "Active";
      openModal(editModal);
      return;
    }

    if (action === "encode") {
      const s = getStudentById(state, id);
      if (!s) return;
      encodeStudentName.textContent = s.fullName;
      encodeStudentId.textContent = s.id;
      encodeGradeInput.value = "";
      openModal(encodeModal);
      encodeGradeInput.focus();
      return;
    }
  });

  editCancelBtn?.addEventListener("click", () => closeModal(editModal));
  editCancelBtn2?.addEventListener("click", () => closeModal(editModal));
  editForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(editForm);
    const id = String(fd.get("studentId") || "").trim().toUpperCase();
    const s = getStudentById(state, id);
    if (!s) return;
    s.fullName = String(fd.get("fullName") || "").trim();
    s.email = String(fd.get("email") || "").trim();
    s.section = String(fd.get("section") || "").trim();
    s.yearLevel = String(fd.get("yearLevel") || "").trim();
    s.password = String(fd.get("password") || "").trim();
    s.academicStatus = String(fd.get("academicStatus") || "").trim();
    saveState(state);
    closeModal(editModal);
    render();
  });

  // encode grades
  encodeCancelBtn?.addEventListener("click", () => closeModal(encodeModal));
  encodeCancelBtn2?.addEventListener("click", () => closeModal(encodeModal));
  encodeSaveBtn?.addEventListener("click", () => {
    const studentId = encodeStudentId.textContent.trim();
    const subjectKey = String(encodeSubjectSelect.value);
    const quarter = String(encodeQuarterSelect.value);
    const grade = clampGrade(Number(encodeGradeInput.value));

    if (!studentId || !subjectKey || !quarter) return;
    if (grade == null) return;

    ensureGradesObj(state, studentId);
    if (!state.grades[studentId][subjectKey]) state.grades[studentId][subjectKey] = {};
    state.grades[studentId][subjectKey][quarter] = grade;
    saveState(state);
    closeModal(encodeModal);
    render();
  });

  // logout
  const logoutBtn = document.getElementById("teacherLogoutBtn");
  logoutBtn?.addEventListener("click", () => {
    clearSession();
    goto("loginpage.html");
  });

  render();
}

// ---------- Subject teacher dashboard ----------
function initSubjectTeacherDashboard() {
  const marker = document.querySelector("[data-page='subject-teacher-dashboard']");
  if (!marker) return;

  const session = getSession();
  if (!session || session.role !== "teacher") {
    goto("loginpage.html");
    return;
  }

  const state = loadState();
  if (!state.outcomes) state.outcomes = {};

  const nameEl = document.getElementById("subjectTeacherName");
  if (nameEl) nameEl.textContent = state.auth.teacher.name;

  const backBtn = document.getElementById("backToMainTeacherBtn");
  const logoutBtn = document.getElementById("subjectTeacherLogoutBtn");

  const panelTitle = document.getElementById("panelTitle");
  const quarterTabs = document.getElementById("quarterTabs");
  const sectionSelect = document.getElementById("stSectionSelect");
  const subjectSelect = document.getElementById("stSubjectSelect");
  const tbody = document.getElementById("stTableBody");
  const saveBtn = document.getElementById("stSaveBtn");
  const editToggleBtn = document.getElementById("stEditToggleBtn");

  let selectedQuarter = state.meta.quarters[0];
  let isEditable = false;

  function currentSection() {
    return String(sectionSelect?.value || state.meta.sections[0] || "");
  }

  function currentSubjectKey() {
    return String(subjectSelect?.value || state.meta.subjects[0]?.key || "");
  }

  function setQuarter(q) {
    selectedQuarter = q;
    renderTabs();
    renderTable();
  }

  function renderTabs() {
    if (!quarterTabs) return;
    quarterTabs.innerHTML = "";
    state.meta.quarters.forEach((q) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = q;
      if (q === selectedQuarter) b.classList.add("active");
      b.addEventListener("click", () => setQuarter(q));
      quarterTabs.appendChild(b);
    });
  }

  function studentsInSection() {
    const sec = currentSection();
    return state.students
      .filter((s) => s.section === sec)
      .sort((a, b) => a.id.localeCompare(b.id));
  }

  function outcomeFor(studentId, subjectKey, quarter) {
    const o = (state.outcomes?.[studentId]?.[subjectKey]?.[quarter]) || null;
    if (o) return o;
    const g = state.grades?.[studentId]?.[subjectKey]?.[quarter];
    if (typeof g === "number") return g >= 75 ? "pass" : "failed";
    return "pass";
  }

  function pill(status) {
    const map = {
      pass: { label: "pass", cls: "pass" },
      failed: { label: "failed", cls: "failed" },
      dropout: { label: "dropout", cls: "dropout" },
      transferred: { label: "transferred", cls: "transferred" },
    };
    return map[status] || map.pass;
  }

  function renderTable() {
    const subjectKey = currentSubjectKey();
    const subject = state.meta.subjects.find((s) => s.key === subjectKey);
    if (panelTitle) panelTitle.textContent = `${(subject?.name || "SUBJECT").toUpperCase()} • ${currentSection()}`;

    if (!tbody) return;
    tbody.innerHTML = "";

    studentsInSection().forEach((s) => {
      const gradeVal = state.grades?.[s.id]?.[subjectKey]?.[selectedQuarter];
      const status = outcomeFor(s.id, subjectKey, selectedQuarter);
      const p = pill(status);

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>
          <div class="student-cell">
            <div class="avatar-sm">${initials(s.fullName)}</div>
            <div>
              <div style="font-weight:900">${s.fullName}</div>
            </div>
          </div>
        </td>
        <td>${s.id}</td>
        <td>
          <input
            type="number"
            min="0"
            max="100"
            data-field="grade"
            data-id="${s.id}"
            value="${typeof gradeVal === "number" ? gradeVal : ""}"
            ${isEditable ? "" : "disabled"}
            placeholder="—"
          />
        </td>
        <td>
          ${
            isEditable
              ? `
                <select data-field="status" data-id="${s.id}">
                  <option value="pass" ${status === "pass" ? "selected" : ""}>pass</option>
                  <option value="failed" ${status === "failed" ? "selected" : ""}>failed</option>
                  <option value="dropout" ${status === "dropout" ? "selected" : ""}>dropout</option>
                  <option value="transferred" ${status === "transferred" ? "selected" : ""}>transferred</option>
                </select>
              `
              : `<span class="pill ${p.cls}">${p.label}</span>`
          }
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  function readEdits() {
    const subjectKey = currentSubjectKey();
    const quarter = selectedQuarter;
    const secStudents = new Set(studentsInSection().map((s) => s.id));

    const gradeInputs = document.querySelectorAll("input[data-field='grade'][data-id]");
    const statusSelects = document.querySelectorAll("select[data-field='status'][data-id]");

    const gradesById = {};
    gradeInputs.forEach((inp) => {
      const id = inp.getAttribute("data-id");
      if (!id || !secStudents.has(id)) return;
      const raw = String(inp.value || "").trim();
      gradesById[id] = raw === "" ? null : clampGrade(Number(raw));
    });

    const statusById = {};
    statusSelects.forEach((sel) => {
      const id = sel.getAttribute("data-id");
      if (!id || !secStudents.has(id)) return;
      statusById[id] = String(sel.value || "pass");
    });

    return { subjectKey, quarter, gradesById, statusById };
  }

  function saveAll() {
    const { subjectKey, quarter, gradesById, statusById } = readEdits();
    if (!subjectKey) return;

    Object.keys(gradesById).forEach((studentId) => {
      const status = statusById[studentId] || "pass";
      const grade = gradesById[studentId];

      ensureGradesObj(state, studentId);
      if (!state.grades[studentId][subjectKey]) state.grades[studentId][subjectKey] = {};

      ensureOutcomesObj(state, studentId);
      if (!state.outcomes[studentId][subjectKey]) state.outcomes[studentId][subjectKey] = {};
      state.outcomes[studentId][subjectKey][quarter] = status;

      if (status === "dropout" || status === "transferred") {
        state.grades[studentId][subjectKey][quarter] = null;
      } else {
        if (grade == null) return;
        state.grades[studentId][subjectKey][quarter] = grade;
      }
    });

    saveState(state);
    isEditable = false;
    if (editToggleBtn) editToggleBtn.textContent = "EDIT";
    renderTable();
  }

  // populate selects
  if (sectionSelect) {
    sectionSelect.innerHTML = state.meta.sections.map((s) => `<option value="${s}">${s}</option>`).join("");
  }
  if (subjectSelect) {
    subjectSelect.innerHTML = state.meta.subjects.map((s) => `<option value="${s.key}">${s.name}</option>`).join("");
  }

  sectionSelect?.addEventListener("change", renderTable);
  subjectSelect?.addEventListener("change", renderTable);

  editToggleBtn?.addEventListener("click", () => {
    isEditable = !isEditable;
    editToggleBtn.textContent = isEditable ? "LOCK" : "EDIT";
    renderTable();
  });
  saveBtn?.addEventListener("click", saveAll);

  backBtn?.addEventListener("click", () => goto("teacherdashboard.html"));
  logoutBtn?.addEventListener("click", () => {
    clearSession();
    goto("loginpage.html");
  });

  renderTabs();
  renderTable();
}

// ---------- bootstrap ----------
document.addEventListener("DOMContentLoaded", () => {
  initLoginPage();
  initStudentDashboard();
  initTeacherDashboard();
  initSubjectTeacherDashboard();
});

