/**
 * Pharm-D Student Transcript Template
 * - Fixed 5-year Pharm-D curriculum & max marks (4700 total)
 * - Users only enter student info, photo, year/roll no, and obtained marks
 * - Live error detection + pre-download validation feedback
 * - Original-quality student photo & .xlsx download named "<RegNo> - <Name>.xlsx"
 */

const STORAGE_KEY = "pharmd_student_template_v3";

const FIXED_CURRICULUM = [
  {
    title: "FIRST PROFESSIONAL",
    defaultYear: "2020-2021",
    defaultRoll: "000101",
    courses: [
      { id: "c1", name: "Pharmaceutical Chemistry-I (Organic)", max: 200 },
      { id: "c2", name: "Pharmaceutical Chemistry-II (Biochemistry)", max: 200 },
      { id: "c3", name: "Pharmaceutics-I (Physical Pharmacy)", max: 200 },
      { id: "c4", name: "Physiology", max: 200 },
      { id: "c5", name: "Anatomy & Histology", max: 100 },
      { id: "c6", name: "English", max: 100 }
    ]
  },
  {
    title: "SECOND PROFESSIONAL",
    defaultYear: "2021-2022",
    defaultRoll: "000102",
    courses: [
      { id: "c7", name: "Pharmaceutics-II (Dosage Forms Science)", max: 200 },
      { id: "c8", name: "Pharmacology and Therapeutics-I", max: 200 },
      { id: "c9", name: "Pharmacognosy-I (Basic)", max: 200 },
      { id: "c10", name: "Pharmaceutics-III (Microbiology & Immunology)", max: 200 },
      { id: "c11", name: "Pakistan Studies & Islamic Studies (Compulsory)", max: 100 },
      { id: "c12", name: "Pharmacy Practice-I (Mathematics & Biostatistics)", max: 100 }
    ]
  },
  {
    title: "THIRD PROFESSIONAL",
    defaultYear: "2022-2023",
    defaultRoll: "000103",
    courses: [
      { id: "c13", name: "Pathology", max: 100 },
      { id: "c14", name: "Pharmacology & Therapeutics-II", max: 200 },
      { id: "c15", name: "Pharmacognosy-II (Advanced)", max: 200 },
      { id: "c16", name: "Pharmacy Practice-II (Disp., Comm., Soc. & Admin Pharmacy)", max: 200 },
      { id: "c17", name: "Pharmaceutical Chemistry-III (Pharmaceutical Analysis)", max: 200 },
      { id: "c18", name: "Pharmacy Practice-III (Computer & Its Applications in Pharmacy)", max: 100 }
    ]
  },
  {
    title: "FOURTH PROFESSIONAL",
    defaultYear: "2023-2024",
    defaultRoll: "000104",
    courses: [
      { id: "c19", name: "Pharmacy Practice-IV (Hospital Pharmacy)", max: 100 },
      { id: "c20", name: "Pharmacy Practice-V (Clinical Pharmacy-I)", max: 200 },
      { id: "c21", name: "Pharmaceutics-IV (Industrial Pharmacy)", max: 200 },
      { id: "c22", name: "Pharmaceutics-V (Biopharmaceutics & Pharmacokinetics)", max: 200 },
      { id: "c23", name: "Pharmaceutics-VI (Pharmaceutical Quality Management)", max: 200 }
    ]
  },
  {
    title: "FIFTH PROFESSIONAL",
    defaultYear: "2024-2025",
    defaultRoll: "000105",
    courses: [
      { id: "c24", name: "Pharmaceutical Chemistry-IV (Medicinal Chemistry)", max: 200 },
      { id: "c25", name: "Pharmacy Practice-VI (Adv. Clinical Pharmacy-II)", max: 200 },
      { id: "c26", name: "Pharmaceutics-VII (Pharmaceutical Technology)", max: 200 },
      { id: "c27", name: "Pharmacy Practice-VII (Forensic Pharmacy)", max: 100 },
      { id: "c28", name: "Pharmacy Practice-VIII (Pharmaceutical Management & Marketing)", max: 100 }
    ]
  }
];

function createDefaultState() {
  return {
    student: {
      name: "",
      fatherName: "",
      cnic: "",
      regNo: ""
    },
    photo: {
      dataUrl: "",
      rawBase64: "",
      ext: "",
      width: 0,
      height: 0
    },
    years: FIXED_CURRICULUM.map((prof) => ({
      academicYear: prof.defaultYear,
      rollNo: prof.defaultRoll
    })),
    marks: {} // keyed by course.id -> "" or number
  };
}

let state = loadState();

function loadState() {
  const base = createDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    return {
      student: { ...base.student, ...(parsed.student || {}) },
      photo: { ...base.photo, ...(parsed.photo || {}) },
      years: Array.isArray(parsed.years) && parsed.years.length === FIXED_CURRICULUM.length
        ? parsed.years.map((y, idx) => ({
            academicYear: y?.academicYear ?? FIXED_CURRICULUM[idx].defaultYear,
            rollNo: y?.rollNo ?? FIXED_CURRICULUM[idx].defaultRoll
          }))
        : base.years,
      marks: parsed.marks && typeof parsed.marks === "object" ? parsed.marks : {}
    };
  } catch {
    return base;
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Keep full-quality photo in memory if it exceeds localStorage quota
    try {
      const textOnly = { ...state, photo: createDefaultState().photo };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(textOnly));
    } catch {
      // Ignore if storage is disabled
    }
  }
}

function getByPath(obj, path) {
  return path.split(".").reduce((acc, key) => (acc ? acc[key] : ""), obj);
}

function setByPath(obj, path, value) {
  const keys = path.split(".");
  const last = keys.pop();
  const target = keys.reduce((acc, key) => acc[key], obj);
  target[last] = value;
}

function buildDownloadFilename() {
  const cleanPart = (val) => String(val || "").trim().replace(/[\\/:*?"<>|]+/g, "-");
  const regPart = cleanPart(state.student.regNo);
  const namePart = cleanPart(state.student.name);
  const base = [regPart, namePart].filter(Boolean).join(" - ") || "RegNo - Name";
  return `${base}.xlsx`;
}

function calculateSummary() {
  let grandObtained = 0;
  let grandMax = 0;

  const profTotals = FIXED_CURRICULUM.map((prof) => {
    let obtained = 0;
    let max = 0;
    prof.courses.forEach((course) => {
      const raw = state.marks[course.id];
      const val = raw === "" || raw === undefined || raw === null ? 0 : Number(raw);
      obtained += Number.isFinite(val) ? Math.max(0, val) : 0;
      max += course.max;
    });
    grandObtained += obtained;
    grandMax += max;
    return { obtained, max };
  });

  const percentage = grandMax > 0 ? (grandObtained / grandMax) * 100 : 0;
  return { profTotals, grandObtained, grandMax, percentage };
}

/**
 * Validates student info and entered marks.
 * Returns { errors: string[], warnings: string[], invalidFields: Set<string>, invalidCourses: Set<string> }.
 */
function validateTemplate(strict) {
  const errors = [];
  const warnings = [];
  const invalidFields = new Set();
  const invalidCourses = new Set();

  const name = (state.student.name || "").trim();
  const fName = (state.student.fatherName || "").trim();
  const cnic = (state.student.cnic || "").trim();
  const regNo = (state.student.regNo || "").trim();

  // Format check on CNIC whenever user enters something
  if (cnic) {
    const digits = cnic.replace(/\D/g, "");
    if (digits.length !== 13) {
      errors.push("CNIC must contain exactly 13 digits (e.g. 35102-5176853-3).");
      invalidFields.add("studentCnic");
    }
  }

  // Always check marks bounds live
  let blankCoursesCount = 0;
  let courseNum = 0;
  FIXED_CURRICULUM.forEach((prof) => {
    prof.courses.forEach((course) => {
      courseNum += 1;
      const raw = state.marks[course.id];
      if (raw === "" || raw === undefined || raw === null) {
        blankCoursesCount += 1;
        return;
      }
      const num = Number(raw);
      if (!Number.isFinite(num) || num < 0) {
        errors.push(`Course ${courseNum} (${course.name}): Obtained marks cannot be negative.`);
        invalidCourses.add(course.id);
      } else if (num > course.max) {
        errors.push(`Course ${courseNum} (${course.name}): Obtained marks (${num}) exceed Max marks (${course.max}).`);
        invalidCourses.add(course.id);
      }
    });
  });

  if (strict) {
    if (!regNo) {
      errors.push("Registration Number (Reg. No) is required for the transcript and file name.");
      invalidFields.add("regNo");
    }
    if (!name) {
      errors.push("Student Name is required for the transcript and file name.");
      invalidFields.add("studentName");
    }
    if (!fName) {
      warnings.push("Father's Name (F. Name) is empty.");
      invalidFields.add("fatherName");
    }
    if (!cnic) {
      warnings.push("CNIC is empty.");
      invalidFields.add("studentCnic");
    }
    if (!state.photo.dataUrl) {
      warnings.push("Student Photo has not been uploaded.");
    }
    if (blankCoursesCount > 0) {
      warnings.push(`${blankCoursesCount} course(s) still have empty obtained marks (counted as 0).`);
    }
  }

  return { errors, warnings, invalidFields, invalidCourses };
}

function showValidationUI(errors, warnings) {
  const box = document.getElementById("validationBox");
  const title = document.getElementById("validationTitle");
  const list = document.getElementById("validationList");

  // Clear previous highlights
  document.querySelectorAll(".input-invalid").forEach((el) => el.classList.remove("input-invalid"));

  if (errors.length === 0 && warnings.length === 0) {
    box.hidden = true;
    list.innerHTML = "";
    return;
  }

  const items = errors.length > 0 ? errors : warnings;
  box.hidden = false;
  box.classList.toggle("is-warning", errors.length === 0);
  title.textContent =
    errors.length > 0
      ? `Please fix ${errors.length} error(s):`
      : `Notice (${warnings.length} incomplete item(s)):`;
  list.innerHTML = items.map((msg) => `<li>${escapeHtml(msg)}</li>`).join("");
}

function applyLiveValidation() {
  const { errors, invalidFields, invalidCourses } = validateTemplate(false);
  showValidationUI(errors, []);

  invalidFields.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.add("input-invalid");
  });
  invalidCourses.forEach((cid) => {
    const el = document.querySelector(`[data-course-id="${cid}"]`);
    if (el) el.classList.add("input-invalid");
  });
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderSheet() {
  const summary = calculateSummary();

  document.getElementById("viewStudentName").textContent = state.student.name;
  document.getElementById("viewFatherName").textContent = state.student.fatherName;
  document.getElementById("viewStudentCnic").textContent = state.student.cnic;
  document.getElementById("viewRegNo").textContent = state.student.regNo;
  document.getElementById("filenamePreview").textContent = buildDownloadFilename();

  const photoBox = document.getElementById("studentPhotoBox");
  const removeBtn = document.getElementById("removePhotoBtn");
  const uploadLabel = document.getElementById("photoUploadLabel");

  if (state.photo.dataUrl) {
    photoBox.innerHTML = `<img src="${state.photo.dataUrl}" alt="Student Photo" />`;
    removeBtn.hidden = false;
    uploadLabel.textContent = "Change Student Photo";
  } else {
    photoBox.innerHTML = `<div class="photo-placeholder">Student Photo</div>`;
    removeBtn.hidden = true;
    uploadLabel.textContent = "Upload Student Photo (Original Quality)";
  }

  const tbody = document.getElementById("transcriptBody");
  let courseCounter = 0;
  let html = "";

  FIXED_CURRICULUM.forEach((prof, pIdx) => {
    const profTotal = summary.profTotals[pIdx];
    const yearMeta = state.years[pIdx] || { academicYear: prof.defaultYear, rollNo: prof.defaultRoll };

    html += `
      <tr class="prof-banner">
        <td colspan="3">${escapeHtml(prof.title)}</td>
      </tr>
    `;

    prof.courses.forEach((course, cIdx) => {
      courseCounter += 1;
      const raw = state.marks[course.id];
      const obt = raw === "" || raw === undefined || raw === null ? 0 : Number(raw);

      html += `<tr>`;
      if (cIdx === 0) {
        html += `
          <td class="year-cell" rowspan="${prof.courses.length}">
            <div class="year-rotated">
              <span>${escapeHtml(yearMeta.academicYear)}</span>
              <span>Roll No</span>
              <span>${escapeHtml(yearMeta.rollNo)}</span>
            </div>
          </td>
        `;
      }
      html += `
        <td class="course-cell">${courseCounter}. ${escapeHtml(course.name)}</td>
        <td class="marks-cell">${Number.isFinite(obt) ? obt : 0}/${course.max}</td>
      </tr>`;
    });

    html += `
      <tr class="prof-total-row">
        <td></td>
        <td class="prof-total-label">Total:</td>
        <td class="prof-total-val">${profTotal.obtained}/${profTotal.max}</td>
      </tr>
    `;
  });

  tbody.innerHTML = html;

  document.getElementById("viewGrandTotal").textContent = `${summary.grandObtained}/${summary.grandMax}`;
  document.getElementById("viewPercentage").textContent = `${summary.percentage.toFixed(2)}%`;
}

function renderEditorControls() {
  document.querySelectorAll("[data-bind]").forEach((el) => {
    el.value = getByPath(state, el.dataset.bind) ?? "";
  });

  const container = document.getElementById("profEditorsContainer");
  container.innerHTML = "";
  let courseCounter = 0;

  FIXED_CURRICULUM.forEach((prof, pIdx) => {
    const yearMeta = state.years[pIdx] || { academicYear: prof.defaultYear, rollNo: prof.defaultRoll };
    const details = document.createElement("details");
    details.className = "prof-accordion";
    if (pIdx === 0) details.open = true;

    const summary = document.createElement("summary");
    summary.innerHTML = `<span>${escapeHtml(prof.title)}</span><span>${escapeHtml(yearMeta.academicYear)}</span>`;
    details.appendChild(summary);

    const body = document.createElement("div");
    body.className = "prof-accordion-body";

    const metaGrid = document.createElement("div");
    metaGrid.className = "form-grid";
    metaGrid.innerHTML = `
      <div class="form-group">
        <label>Academic Year</label>
        <input type="text" value="${escapeHtml(yearMeta.academicYear)}" data-prof="${pIdx}" data-field="academicYear" />
      </div>
      <div class="form-group">
        <label>Roll No.</label>
        <input type="text" value="${escapeHtml(yearMeta.rollNo)}" data-prof="${pIdx}" data-field="rollNo" />
      </div>
    `;
    body.appendChild(metaGrid);

    const headerLabels = document.createElement("div");
    headerLabels.className = "course-edit-headers";
    headerLabels.innerHTML = `<span>Subject (Fixed)</span><span>Obtained</span><span>Max</span>`;
    body.appendChild(headerLabels);

    prof.courses.forEach((course) => {
      courseCounter += 1;
      const raw = state.marks[course.id];
      const obtVal = raw === "" || raw === undefined || raw === null ? "" : Number(raw);

      const row = document.createElement("div");
      row.className = "course-edit-row";
      row.innerHTML = `
        <span class="course-fixed-label">${courseCounter}. ${escapeHtml(course.name)}</span>
        <input type="number" min="0" max="${course.max}" placeholder="0" value="${obtVal}" data-course-id="${course.id}" />
        <span class="course-max-fixed">${course.max}</span>
      `;
      body.appendChild(row);
    });

    details.appendChild(body);
    container.appendChild(details);
  });
}

function attachEventListeners() {
  document.querySelectorAll("[data-bind]").forEach((el) => {
    el.addEventListener("input", (e) => {
      setByPath(state, e.target.dataset.bind, e.target.value);
      saveState();
      renderSheet();
      applyLiveValidation();
    });
  });

  document.getElementById("profEditorsContainer").addEventListener("input", (e) => {
    const target = e.target;

    if (target.dataset.prof !== undefined && target.dataset.field) {
      const pIdx = Number(target.dataset.prof);
      state.years[pIdx][target.dataset.field] = target.value;
    } else if (target.dataset.courseId) {
      state.marks[target.dataset.courseId] = target.value === "" ? "" : Number(target.value);
    } else {
      return;
    }

    saveState();
    renderSheet();
    applyLiveValidation();
  });

  // Preserve exact uploaded image quality (no resizing or JPEG recompression)
  document.getElementById("studentPhotoInput").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showValidationUI(["Please upload a valid image file (PNG, JPG, JPEG, or WebP)."], []);
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => {
      showValidationUI(["Failed to read the selected image file. Please try another file."], []);
    };
    reader.onload = () => {
      const originalDataUrl = reader.result;
      const img = new Image();
      img.onerror = () => {
        showValidationUI(["The selected image could not be decoded. Please upload a valid PNG or JPG photo."], []);
      };
      img.onload = () => {
        const match = /^data:image\/(png|jpeg|jpg);base64,(.+)$/i.exec(originalDataUrl);
        if (match) {
          state.photo = {
            dataUrl: originalDataUrl,
            rawBase64: match[2],
            ext: match[1].toLowerCase() === "jpg" ? "jpeg" : match[1].toLowerCase(),
            width: img.naturalWidth,
            height: img.naturalHeight
          };
        } else {
          const canvas = document.createElement("canvas");
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0);
          const pngUrl = canvas.toDataURL("image/png");
          state.photo = {
            dataUrl: pngUrl,
            rawBase64: pngUrl.split(",")[1],
            ext: "png",
            width: img.naturalWidth,
            height: img.naturalHeight
          };
        }
        saveState();
        renderSheet();
        applyLiveValidation();
      };
      img.src = originalDataUrl;
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  });

  document.getElementById("removePhotoBtn").addEventListener("click", () => {
    state.photo = createDefaultState().photo;
    saveState();
    renderSheet();
    applyLiveValidation();
  });

  document.getElementById("toggleEditorBtn").addEventListener("click", (e) => {
    const panel = document.getElementById("editorPanel");
    const hidden = panel.classList.toggle("is-hidden");
    e.target.textContent = hidden ? "Show Editor" : "Hide Editor";
  });

  document.getElementById("exportExcelBtn").addEventListener("click", exportToExcel);

  document.getElementById("resetBtn").addEventListener("click", () => {
    if (!confirm("Reset all entered student details and obtained marks?")) return;
    state = createDefaultState();
    saveState();
    renderEditorControls();
    renderSheet();
    applyLiveValidation();
  });
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * Validates fields, generates styled .xlsx with the blue Pharm-D banner,
 * embeds full-quality photo, and names file "<RegNo> - <Name>.xlsx".
 */
async function exportToExcel() {
  const { errors, warnings, invalidFields, invalidCourses } = validateTemplate(true);

  if (errors.length > 0) {
    const panel = document.getElementById("editorPanel");
    if (panel.classList.contains("is-hidden")) {
      panel.classList.remove("is-hidden");
      document.getElementById("toggleEditorBtn").textContent = "Hide Editor";
    }
    showValidationUI(errors, []);
    invalidFields.forEach((id) => document.getElementById(id)?.classList.add("input-invalid"));
    invalidCourses.forEach((cid) => document.querySelector(`[data-course-id="${cid}"]`)?.classList.add("input-invalid"));
    panel.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  if (warnings.length > 0) {
    showValidationUI([], warnings);
    const proceed = confirm(
      `Notice:\n- ${warnings.join("\n- ")}\n\nDo you still want to download the Excel file?`
    );
    if (!proceed) return;
  } else {
    showValidationUI([], []);
  }

  if (typeof ExcelJS === "undefined") {
    showValidationUI(
      ["Excel export library (ExcelJS) failed to load. Please check your internet connection and refresh the page."],
      []
    );
    return;
  }

  try {
    const summary = calculateSummary();
    const workbook = new ExcelJS.Workbook();
    workbook.creator = "Pharm-D Student Transcript Template";
    workbook.created = new Date();

    const sheet = workbook.addWorksheet("Transcript", {
      views: [{ showGridLines: false }],
      pageSetup: {
        paperSize: 9, // A4
        orientation: "portrait",
        fitToPage: true,
        fitToWidth: 1,
        fitToHeight: 1,
        horizontalCentered: true,
        margins: {
          left: 0.3,
          right: 0.3,
          top: 0.3,
          bottom: 0.3,
          header: 0.1,
          footer: 0.1
        }
      }
    });

    sheet.columns = [
      { width: 11 }, // A: Academic Year & top labels
      { width: 52 }, // B: Name of Course (left)
      { width: 15 }, // C: Name of Course (right) & G. Total / Percentage labels
      { width: 18 }  // D: Total Marks, Student Photo, & G. Total / Percentage values
    ];

    const thinBorder = {
      top: { style: "thin", color: { argb: "FF111827" } },
      left: { style: "thin", color: { argb: "FF111827" } },
      bottom: { style: "thin", color: { argb: "FF111827" } },
      right: { style: "thin", color: { argb: "FF111827" } }
    };

    const lightBorder = {
      top: { style: "thin", color: { argb: "FFCBD5E1" } },
      left: { style: "thin", color: { argb: "FFCBD5E1" } },
      bottom: { style: "thin", color: { argb: "FFCBD5E1" } },
      right: { style: "thin", color: { argb: "FFCBD5E1" } }
    };

    const bannerFill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0077B6" } };

    // Rows 1-4: Name, F. Name, CNIC, Reg. No + Student Photo
    const infoRows = [
      ["Name:", state.student.name],
      ["F. Name:", state.student.fatherName],
      ["CNIC:", state.student.cnic],
      ["Reg. No", state.student.regNo]
    ];

    infoRows.forEach(([label, val], idx) => {
      const rNum = idx + 1;
      const row = sheet.getRow(rNum);
      row.height = 22;

      const lCell = row.getCell(1);
      lCell.value = label;
      lCell.font = { name: "Times New Roman", size: 11, bold: true };
      lCell.alignment = { vertical: "middle", horizontal: "right" };
      lCell.border = lightBorder;

      sheet.mergeCells(rNum, 2, rNum, 3);
      const vCell = row.getCell(2);
      vCell.value = val || "";
      vCell.font = { name: "Times New Roman", size: 11 };
      vCell.alignment = { vertical: "middle", horizontal: "center" };
      row.getCell(2).border = lightBorder;
      row.getCell(3).border = lightBorder;
    });

    // Photo box D1:D4
    sheet.mergeCells("D1:D4");
    const photoCell = sheet.getCell("D1");
    photoCell.border = thinBorder;
    photoCell.alignment = { vertical: "middle", horizontal: "center" };

    if (state.photo.rawBase64 && (state.photo.ext === "png" || state.photo.ext === "jpeg")) {
      const imageId = workbook.addImage({
        base64: state.photo.rawBase64,
        extension: state.photo.ext
      });

      const boxW = 122;
      const boxH = 112;
      const natW = state.photo.width || boxW;
      const natH = state.photo.height || boxH;
      const scale = Math.min(boxW / natW, boxH / natH);
      const drawW = Math.round(natW * scale);
      const drawH = Math.round(natH * scale);

      sheet.addImage(imageId, {
        tl: { col: 3.06, row: 0.08 },
        ext: { width: drawW, height: drawH },
        editAs: "oneCell"
      });
    } else {
      photoCell.value = "Student Photo";
      photoCell.font = { name: "Calibri", size: 9, color: { argb: "FF64748B" } };
    }

    // Row 5: Spacer
    sheet.getRow(5).height = 6;

    // Row 6: Transcript Title Banner
    sheet.mergeCells("A6:D6");
    const titleRow = sheet.getRow(6);
    titleRow.height = 18;
    const titleCell = titleRow.getCell(1);
    titleCell.value = "TRANSCRIPT OF DOCTOR OF PHARMACY (Pharm-D)";
    titleCell.fill = bannerFill;
    titleCell.font = { name: "Calibri", size: 10.5, bold: true, color: { argb: "FFFFFFFF" } };
    titleCell.alignment = { vertical: "middle", horizontal: "center" };
    for (let c = 1; c <= 4; c += 1) titleRow.getCell(c).border = thinBorder;

    // Row 7: 3-Column Table Header
    const hRow = sheet.getRow(7);
    hRow.height = 24;
    sheet.mergeCells("B7:C7");

    hRow.getCell(1).value = "Academic\nYear";
    hRow.getCell(2).value = "Name of Course";
    hRow.getCell(4).value = "Total Marks";

    for (let c = 1; c <= 4; c += 1) {
      const cell = hRow.getCell(c);
      cell.font = { name: "Calibri", size: 9.5, bold: true };
      cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
      cell.border = thinBorder;
    }

    // Rows 8+: 5 Professional Sections
    let rowIdx = 8;
    let courseCounter = 0;

    FIXED_CURRICULUM.forEach((prof, pIdx) => {
      const profTotal = summary.profTotals[pIdx];
      const yearMeta = state.years[pIdx] || { academicYear: prof.defaultYear, rollNo: prof.defaultRoll };

      sheet.mergeCells(rowIdx, 1, rowIdx, 4);
      const bRow = sheet.getRow(rowIdx);
      bRow.height = 16;
      const bCell = bRow.getCell(1);
      bCell.value = prof.title;
      bCell.fill = bannerFill;
      bCell.font = { name: "Calibri", size: 9.5, bold: true, color: { argb: "FFFFFFFF" } };
      bCell.alignment = { vertical: "middle", horizontal: "center" };
      for (let c = 1; c <= 4; c += 1) bRow.getCell(c).border = thinBorder;
      rowIdx += 1;

      const startCourseRow = rowIdx;
      prof.courses.forEach((course) => {
        courseCounter += 1;
        const raw = state.marks[course.id];
        const obt = raw === "" || raw === undefined || raw === null ? 0 : Number(raw);

        const cRow = sheet.getRow(rowIdx);
        cRow.height = 15;
        sheet.mergeCells(rowIdx, 2, rowIdx, 3);

        const courseCell = cRow.getCell(2);
        courseCell.value = `${courseCounter}. ${course.name}`;
        courseCell.font = { name: "Calibri", size: 9 };
        courseCell.alignment = { vertical: "middle", horizontal: "left" };

        const marksCell = cRow.getCell(4);
        marksCell.value = `${Number.isFinite(obt) ? obt : 0}/${course.max}`;
        marksCell.font = { name: "Calibri", size: 9, bold: true };
        marksCell.alignment = { vertical: "middle", horizontal: "center" };

        for (let c = 1; c <= 4; c += 1) cRow.getCell(c).border = thinBorder;
        rowIdx += 1;
      });

      const endCourseRow = rowIdx - 1;
      sheet.mergeCells(startCourseRow, 1, endCourseRow, 1);
      const yearCell = sheet.getCell(startCourseRow, 1);
      yearCell.value = `${yearMeta.academicYear}\nRoll No\n${yearMeta.rollNo}`;
      yearCell.font = { name: "Calibri", size: 8, bold: true, color: { argb: "FF9B1C1C" } };
      yearCell.alignment = { vertical: "middle", horizontal: "center", textRotation: 90, wrapText: true };
      yearCell.border = thinBorder;

      sheet.mergeCells(rowIdx, 2, rowIdx, 3);
      const tRow = sheet.getRow(rowIdx);
      tRow.height = 16;
      const tLabel = tRow.getCell(2);
      tLabel.value = "Total:";
      tLabel.font = { name: "Calibri", size: 9.5, bold: true };
      tLabel.alignment = { vertical: "middle", horizontal: "right" };

      const tVal = tRow.getCell(4);
      tVal.value = `${profTotal.obtained}/${profTotal.max}`;
      tVal.font = { name: "Calibri", size: 9.5, bold: true };
      tVal.alignment = { vertical: "middle", horizontal: "center" };

      for (let c = 1; c <= 4; c += 1) tRow.getCell(c).border = thinBorder;
      rowIdx += 1;
    });

    // Footer: Signature of Student + G. Total & Percentage
    rowIdx += 1;
    const rGrand = sheet.getRow(rowIdx);
    const rPct = sheet.getRow(rowIdx + 1);
    rGrand.height = 18;
    rPct.height = 28;

    rGrand.getCell(3).value = "G. Total";
    rGrand.getCell(3).font = { name: "Calibri", size: 9.5, bold: true, color: { argb: "FF1E3A8A" } };
    rGrand.getCell(3).alignment = { vertical: "middle", horizontal: "left" };
    rGrand.getCell(3).border = thinBorder;

    rGrand.getCell(4).value = `${summary.grandObtained}/${summary.grandMax}`;
    rGrand.getCell(4).font = { name: "Calibri", size: 9.5, bold: true };
    rGrand.getCell(4).alignment = { vertical: "middle", horizontal: "center" };
    rGrand.getCell(4).border = thinBorder;

    rPct.getCell(3).value = "Percentage";
    rPct.getCell(3).font = { name: "Calibri", size: 9.5, bold: true, color: { argb: "FF1E3A8A" } };
    rPct.getCell(3).alignment = { vertical: "middle", horizontal: "left" };
    rPct.getCell(3).border = thinBorder;

    rPct.getCell(4).value = `${summary.percentage.toFixed(2)}%`;
    rPct.getCell(4).font = { name: "Calibri", size: 9.5, bold: true };
    rPct.getCell(4).alignment = { vertical: "middle", horizontal: "center" };
    rPct.getCell(4).border = thinBorder;

    sheet.mergeCells(rowIdx + 1, 1, rowIdx + 1, 2);
    const sigCell = rPct.getCell(1);
    sigCell.value = "_____________________________\nSignature of Student";
    sigCell.font = { name: "Calibri", size: 9.5, bold: true };
    sigCell.alignment = { vertical: "bottom", horizontal: "center", wrapText: true };

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    });
    triggerDownload(blob, buildDownloadFilename());
  } catch (err) {
    showValidationUI([`Failed to generate Excel file: ${err?.message || "Unknown error"}`], []);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderEditorControls();
  renderSheet();
  applyLiveValidation();
  attachEventListeners();
});
