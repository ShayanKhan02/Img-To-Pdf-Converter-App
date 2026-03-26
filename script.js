const imageInput = document.getElementById("imageInput");
const previewContainer = document.getElementById("previewContainer");
const generateBtn = document.getElementById("generateBtn");
const fileSizeInfo = document.getElementById("fileSizeInfo");
const loader = document.getElementById("loader");
const themeToggle = document.getElementById("themeToggle");

let images = [];

/* ---------------- THEME ---------------- */
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
  themeToggle.checked = theme === "dark";
}

const savedTheme = localStorage.getItem("theme");
if (savedTheme) {
  applyTheme(savedTheme);
} else {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(prefersDark ? "dark" : "light");
}

themeToggle.addEventListener("change", () => {
  applyTheme(themeToggle.checked ? "dark" : "light");
});

/* ---------------- IMAGE UPLOAD ---------------- */
imageInput.addEventListener("change", handleFiles);

function handleFiles(e) {
  const files = Array.from(e.target.files);

  files.forEach(file => {
    if (!file.type.startsWith("image/")) {
      alert("Unsupported file type!");
      return;
    }

    const reader = new FileReader();
    reader.onload = function (event) {
      images.push({ file, data: event.target.result });
      renderImages();
    };
    reader.readAsDataURL(file);
  });
}

function renderImages() {
  previewContainer.innerHTML = "";
  let totalSize = 0;

  images.forEach((img, index) => {
    totalSize += img.file.size;

    const col = document.createElement("div");
    col.className = "col-12 col-sm-6 col-md-4 col-lg-3";
    col.innerHTML = `
      <div class="card shadow-sm">
        <img src="${img.data}" class="card-img-top">
        <div class="card-body text-center">
          <button class="btn btn-sm btn-danger" onclick="removeImage(${index})">
            Remove
          </button>
        </div>
      </div>
    `;
    previewContainer.appendChild(col);
  });

  fileSizeInfo.textContent = `Total Size: ${(totalSize / 1024 / 1024).toFixed(2)} MB`;
}

/* ---------------- REMOVE IMAGE ---------------- */
function removeImage(index) {
  images.splice(index, 1);
  renderImages();
}

/* ---------------- DRAG REORDER ---------------- */
new Sortable(previewContainer, {
  animation: 150,
  onEnd: function (evt) {
    const movedItem = images.splice(evt.oldIndex, 1)[0];
    images.splice(evt.newIndex, 0, movedItem);
  }
});

/* ---------------- PDF GENERATION ---------------- */
generateBtn.addEventListener("click", async () => {
  if (images.length === 0) {
    alert("Please upload images first.");
    return;
  }

  loader.classList.remove("d-none");

  const { jsPDF } = window.jspdf;
  const pageSize = document.getElementById("pageSize").value;

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: pageSize
  });

  for (let i = 0; i < images.length; i++) {
    const img = images[i];

    const imgProps = pdf.getImageProperties(img.data);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

    if (i !== 0) pdf.addPage();
    pdf.addImage(img.data, "JPEG", 0, 0, pdfWidth, pdfHeight);
  }

  pdf.save("converted.pdf");

  loader.classList.add("d-none");

  alert("PDF Generated Successfully!");
});

/* ---------------- DRAG & DROP ---------------- */
const uploadArea = document.querySelector(".upload-area");

uploadArea.addEventListener("dragover", e => {
  e.preventDefault();
  uploadArea.classList.add("border-primary");
});

uploadArea.addEventListener("dragleave", () => {
  uploadArea.classList.remove("border-primary");
});

uploadArea.addEventListener("drop", e => {
  e.preventDefault();
  uploadArea.classList.remove("border-primary");
  imageInput.files = e.dataTransfer.files;
  handleFiles({ target: { files: e.dataTransfer.files } });
});
