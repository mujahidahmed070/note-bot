const notesList = document.getElementById("notes-list");
const searchInput = document.getElementById("search");
const exportBtn = document.getElementById("export-btn");

let notes = [];

function renderNotes(filter = "") {
  notesList.innerHTML = "";
  const filtered = notes.filter(
    (n) =>
      n.text.toLowerCase().includes(filter.toLowerCase()) ||
      n.url.toLowerCase().includes(filter.toLowerCase())
  );

  if (filtered.length === 0) {
    notesList.innerHTML = "<p>No notes found.</p>";
    return;
  }

  filtered.forEach((note, i) => {
    const noteDiv = document.createElement("div");
    noteDiv.className = "note";

    const textArea = document.createElement("textarea");
    textArea.value = note.text;
    textArea.rows = 3;
    textArea.addEventListener("change", () => {
      notes[i].text = textArea.value;
      saveNotes();
    });

    const meta = document.createElement("div");
    meta.className = "note-meta";
    meta.textContent = `URL: ${note.url} | ${new Date(note.timestamp).toLocaleString()}`;

    const delBtn = document.createElement("button");
    delBtn.textContent = "Delete";
    delBtn.className = "delete-btn";
    delBtn.onclick = () => {
      if (confirm("Delete this note?")) {
        notes.splice(i, 1);
        saveNotes();
        renderNotes(searchInput.value);
      }
    };

    noteDiv.appendChild(textArea);
    noteDiv.appendChild(meta);
    noteDiv.appendChild(delBtn);
    notesList.appendChild(noteDiv);
  });
}

function saveNotes() {
  chrome.storage.local.set({ notes });
}

function loadNotes() {
  chrome.storage.local.get("notes", (result) => {
    notes = result.notes || [];
    renderNotes();
  });
}

searchInput.addEventListener("input", () => {
  renderNotes(searchInput.value);
});

exportBtn.addEventListener("click", () => {
  if (notes.length === 0) {
    alert("No notes to export!");
    return;
  }
  let md = "";
  notes.forEach((n, i) => {
    md += `### Note ${i + 1}\n`;
    md += `URL: ${n.url}\n`;
    md += `Date: ${new Date(n.timestamp).toLocaleString()}\n\n`;
    md += `${n.text}\n\n---\n\n`;
  });

  const blob = new Blob([md], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  chrome.downloads.download({
    url,
    filename: "notes.md",
    saveAs: true,
  });
});

loadNotes();

// Listen for notes added from content script (background)
chrome.runtime.onMessage.addListener((message) => {
  if (message.action === "noteSaved") {
    loadNotes();
  }
});
