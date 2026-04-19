const EMAILJS_CONFIG = {
  publicKey: "YOUR_EMAILJS_PUBLIC_KEY",
  serviceId: "YOUR_EMAILJS_SERVICE_ID",
  templateId: "YOUR_EMAILJS_TEMPLATE_ID",
  admissionEmail: "admissions@example.com",
};

const form = document.getElementById("enquiry-form");
const steps = [...document.querySelectorAll(".form-step")];
const currentStepText = document.getElementById("current-step");
const progressFill = document.getElementById("progress-fill");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const submitBtn = document.getElementById("submit-btn");
const statusText = document.getElementById("form-status");
const reviewBox = document.getElementById("review-box");
const historyList = document.getElementById("history-list");
const clearHistoryBtn = document.getElementById("clear-history");

let currentStep = 1;

const fieldLabels = {
  fullName: "Full Name",
  email: "Email Address",
  phone: "Mobile Number",
  city: "City",
  qualification: "Qualifying Exam",
  score: "Percentage / Rank",
  passingYear: "Passing Year",
  course: "Preferred Course",
  contactMode: "Preferred Contact Method",
  message: "Student Message",
};

function getFormData() {
  return Object.fromEntries(new FormData(form).entries());
}

function renderStep() {
  steps.forEach((step) => {
    step.classList.toggle("active", Number(step.dataset.step) === currentStep);
  });

  currentStepText.textContent = String(currentStep);
  progressFill.style.width = `${(currentStep / steps.length) * 100}%`;
  prevBtn.classList.toggle("hidden", currentStep === 1);
  nextBtn.classList.toggle("hidden", currentStep === steps.length);
  submitBtn.classList.toggle("hidden", currentStep !== steps.length);

  if (currentStep === steps.length) {
    renderReview();
  }
}

function validateStep(stepNumber) {
  const step = steps.find((item) => Number(item.dataset.step) === stepNumber);
  const fields = [...step.querySelectorAll("input, select, textarea")];

  for (const field of fields) {
    if (!field.checkValidity()) {
      field.reportValidity();
      return false;
    }
  }

  const phone = form.elements.phone.value.trim();
  if (stepNumber === 1 && !/^\d{10}$/.test(phone)) {
    statusText.textContent = "Enter a valid 10-digit mobile number.";
    statusText.className = "status-text error";
    return false;
  }

  statusText.textContent = "";
  statusText.className = "status-text";
  return true;
}

function renderReview() {
  const data = getFormData();
  const summary = Object.entries(data)
    .map(
      ([key, value]) =>
        `<p><strong>${fieldLabels[key] || key}:</strong> ${value || "-"}</p>`
    )
    .join("");

  reviewBox.innerHTML = summary;
}

function saveToHistory(data) {
  const existing = JSON.parse(localStorage.getItem("admissionEnquiries") || "[]");
  const updated = [{ ...data, submittedAt: new Date().toLocaleString() }, ...existing].slice(0, 5);
  localStorage.setItem("admissionEnquiries", JSON.stringify(updated));
  renderHistory();
}

function renderHistory() {
  const entries = JSON.parse(localStorage.getItem("admissionEnquiries") || "[]");

  if (!entries.length) {
    historyList.innerHTML = '<div class="history-card"><p>No enquiries submitted yet.</p></div>';
    return;
  }

  historyList.innerHTML = entries
    .map(
      (entry) => `
        <article class="history-card">
          <h3>${entry.fullName}</h3>
          <p><strong>Course:</strong> ${entry.course}</p>
          <p><strong>Email:</strong> ${entry.email}</p>
          <p><strong>Submitted:</strong> ${entry.submittedAt}</p>
        </article>
      `
    )
    .join("");
}

function buildMailtoLink(data) {
  const subject = encodeURIComponent(`Admission enquiry from ${data.fullName}`);
  const body = encodeURIComponent(
    Object.entries(data)
      .map(([key, value]) => `${fieldLabels[key] || key}: ${value}`)
      .join("\n")
  );

  return `mailto:${EMAILJS_CONFIG.admissionEmail}?subject=${subject}&body=${body}`;
}

async function sendWithEmailJS(data) {
  const hasConfig =
    EMAILJS_CONFIG.publicKey !== "YOUR_EMAILJS_PUBLIC_KEY" &&
    EMAILJS_CONFIG.serviceId !== "YOUR_EMAILJS_SERVICE_ID" &&
    EMAILJS_CONFIG.templateId !== "YOUR_EMAILJS_TEMPLATE_ID";

  if (!hasConfig || typeof emailjs === "undefined") {
    window.location.href = buildMailtoLink(data);
    return "fallback";
  }

  emailjs.init({
    publicKey: EMAILJS_CONFIG.publicKey,
  });

  await emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.templateId, {
    ...data,
    title: "College Admission Enquiry Portal",
  });

  return "emailjs";
}

nextBtn.addEventListener("click", () => {
  if (!validateStep(currentStep)) {
    return;
  }

  currentStep += 1;
  renderStep();
});

prevBtn.addEventListener("click", () => {
  currentStep -= 1;
  renderStep();
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!validateStep(currentStep)) {
    return;
  }

  const data = getFormData();
  submitBtn.disabled = true;
  statusText.textContent = "Sending enquiry...";
  statusText.className = "status-text";

  try {
    const mode = await sendWithEmailJS(data);
    saveToHistory(data);
    form.reset();
    currentStep = 1;
    renderStep();
    reviewBox.innerHTML = "";
    statusText.textContent =
      mode === "emailjs"
        ? "Enquiry sent successfully through EmailJS."
        : "EmailJS is not configured, so your default mail app was opened with the enquiry draft.";
    statusText.className = "status-text success";
  } catch (error) {
    console.error(error);
    statusText.textContent = "Unable to send enquiry. Check EmailJS settings and try again.";
    statusText.className = "status-text error";
  } finally {
    submitBtn.disabled = false;
  }
});

clearHistoryBtn.addEventListener("click", () => {
  localStorage.removeItem("admissionEnquiries");
  renderHistory();
});

renderStep();
renderHistory();
