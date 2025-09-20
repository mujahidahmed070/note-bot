(function () {
  if (window.noteBotInitialized) return; // Prevent double injection
  window.noteBotInitialized = true;

  // Create popup container
  const popup = document.createElement('div');
  popup.id = 'note-bot-popup';
  popup.style.position = 'absolute';
  popup.style.background = '#fff';
  popup.style.border = '1px solid #333';
  popup.style.padding = '8px';
  popup.style.borderRadius = '6px';
  popup.style.boxShadow = '0 2px 6px rgba(0,0,0,0.2)';
  popup.style.zIndex = 999999;
  popup.style.display = 'none';
  popup.style.maxWidth = '300px';
  popup.style.fontFamily = 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif';
  popup.style.fontSize = '14px';

  const textArea = document.createElement('textarea');
  textArea.rows = 4;
  textArea.style.width = '100%';
  textArea.placeholder = 'Edit note or add comments...';

  const saveBtn = document.createElement('button');
  saveBtn.textContent = 'Save Note';
  saveBtn.style.marginTop = '6px';
  saveBtn.style.padding = '6px 10px';
  saveBtn.style.background = '#2196F3';
  saveBtn.style.color = 'white';
  saveBtn.style.border = 'none';
  saveBtn.style.borderRadius = '4px';
  saveBtn.style.cursor = 'pointer';

  popup.appendChild(textArea);
  popup.appendChild(saveBtn);
  document.body.appendChild(popup);

  let selectedText = '';
  let popupVisible = false;

  function saveNote(noteText) {
    chrome.storage.local.get({ notes: [] }, (result) => {
      const notes = result.notes;
      notes.push({
        text: noteText,
        url: window.location.href,
        timestamp: Date.now()
      });
      chrome.storage.local.set({ notes }, () => {
        alert('Note saved!');
        hidePopup();
      });
    });
  }

  function showPopup(x, y, text) {
    selectedText = text;
    textArea.value = text;
    popup.style.left = `${x}px`;
    popup.style.top = `${y}px`;
    popup.style.display = 'block';
    popupVisible = true;
    textArea.focus();
  }

  function hidePopup() {
    popup.style.display = 'none';
    popupVisible = false;
    selectedText = '';
  }

  document.addEventListener('mouseup', (event) => {
    if (!noteModeActive) return;

    const selection = window.getSelection();
    const text = selection.toString().trim();

    if (text.length > 0) {
      const rect = selection.getRangeAt(0).getBoundingClientRect();
      const scrollX = window.scrollX || window.pageXOffset;
      const scrollY = window.scrollY || window.pageYOffset;

      showPopup(rect.left + scrollX, rect.bottom + scrollY + 5, text);
    } else if (popupVisible) {
      hidePopup();
    }
  });

  saveBtn.onclick = () => {
    const noteText = textArea.value.trim();
    if (noteText.length === 0) {
      alert('Cannot save empty note!');
      return;
    }
    saveNote(noteText);
  };

  // Clicking outside popup hides it
  document.addEventListener('mousedown', (event) => {
    if (popupVisible && !popup.contains(event.target)) {
      hidePopup();
    }
  });
})();
