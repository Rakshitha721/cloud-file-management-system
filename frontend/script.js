const API_BASE = "http://localhost:5000/api/files";

const uploadBtn = document.getElementById("uploadBtn");
const fileInput = document.getElementById("fileInput");
const fileList = document.getElementById("fileList");
const tokenInput = document.getElementById("token");

// 📤 Upload File
uploadBtn.addEventListener("click", async () => {
  const token = tokenInput.value.trim();
  const file = fileInput.files[0];

  if (!token) return alert("Please enter JWT token first!");
  if (!file) return alert("Please select a file to upload.");

  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await fetch(`${API_BASE}/upload`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    const data = await res.json();
    if (res.ok) {
      alert("✅ File uploaded successfully!");
      fileInput.value = "";
      loadFiles();
    } else {
      alert(`❌ ${data.message || "Upload failed"}`);
    }
  } catch (error) {
    console.error("Upload error:", error);
    alert("Server error during upload");
  }
});

// 📜 Load Files
async function loadFiles() {
  const token = tokenInput.value.trim();
  if (!token) return;

  try {
    const res = await fetch(API_BASE, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();

    fileList.innerHTML = "";

    if (data.files && data.files.length > 0) {
      data.files.forEach((f) => {
        const li = document.createElement("li");
        li.innerHTML = `
          <a href="${f.fileUrl}" target="_blank">${f.filename}</a>
          <button class="delete-btn" onclick="deleteFile('${f._id}')">Delete</button>
        `;
        fileList.appendChild(li);
      });
    } else {
      fileList.innerHTML = "<li>No files uploaded yet.</li>";
    }
  } catch (error) {
    console.error("List error:", error);
  }
}

// 🗑 Delete File
async function deleteFile(id) {
  const token = tokenInput.value.trim();

  if (!confirm("Are you sure you want to delete this file?")) return;

  try {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();

    if (res.ok) {
      alert("🗑 File deleted!");
      loadFiles();
    } else {
      alert(`❌ ${data.message}`);
    }
  } catch (error) {
    console.error("Delete error:", error);
  }
}
