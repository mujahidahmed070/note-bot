let noteModeActive = false;

chrome.action.onClicked.addListener(async (tab) => {
  noteModeActive = !noteModeActive;

  if (noteModeActive) {
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: enableNoteMode,
    });
  } else {
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: disableNoteMode,
    });
  }

  // Update icon/title for feedback
  chrome.action.setTitle({
    tabId: tab.id,
    title: noteModeActive ? "Note Mode: ON - Click to disable" : "Note Mode: OFF - Click to enable",
  });
  chrome.action.setIcon({
    tabId: tab.id,
    path: noteModeActive
      ? {
          "16": "icon48.png",
          "48": "icon128.png",
          "128": "icon128.png",
        }
      : {
          "16": "icon16.png",
          "48": "icon48.png",
          "128": "icon128.png",
        },
  });
});

// Functions injected into page to toggle note mode UI
function enableNoteMode() {
  if (window.noteModeActive) return;
  window.noteModeActive = true;

  document.body.style.cursor = "crosshair";

  function mouseUpHandler(e) {
    const selection = window.getSelection();
    const text = selection.toString().trim();
    if (text.length === 0) return;

    // Remove any existing popup
    const existingPopup = document.getElementById("note-taker-popup");
    if (existingPopup) existingPopup.remove();

    // Create popup near selection
    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();

    const popup = document.createElement("div");
    popup.id = "note-taker-popup";
    popup.style.position = "fixed";
    popup.style.top = `${rect.bottom + 5}px`;
    popup.style.left = `${rect.left}px`;
    popup.style.background = "#1e1e1e";
    popup.style.color = "#fff";
    popup.style.padding = "8px 12px";
    popup.style.borderRadius = "6px";
    popup.style.boxShadow = "0 2px 8px rgba(0,0,0,0.3)";
    popup.style.zIndex = 2147483647;
    popup.style.fontFamily = "Segoe UI, Tahoma, Geneva, Verdana, sans-serif";
    popup.style.fontSize = "14px";
    popup.style.userSelect = "none";
    popup.style.display = "flex";
    popup.style.gap = "8px";

    // Save button
    const saveBtn = document.createElement("button");
    saveBtn.textContent = "Save Note";
    saveBtn.style.background = "#4CAF50";
    saveBtn.style.border = "none";
    saveBtn.style.color = "white";
    saveBtn.style.padding = "6px 12px";
    saveBtn.style.borderRadius = "4px";
    saveBtn.style.cursor = "pointer";
    saveBtn.style.fontWeight = "600";
    saveBtn.style.transition = "background-color 0.2s ease-in-out";
    saveBtn.onmouseenter = () => (saveBtn.style.background = "#45a049");
    saveBtn.onmouseleave = () => (saveBtn.style.background = "#4CAF50");

    // Cancel button
    const cancelBtn = document.createElement("button");
    cancelBtn.textContent = "Cancel";
    cancelBtn.style.background = "#f44336";
    cancelBtn.style.border = "none";
    cancelBtn.style.color = "white";
    cancelBtn.style.padding = "6px 12px";
    cancelBtn.style.borderRadius = "4px";
    cancelBtn.style.cursor = "pointer";
    cancelBtn.style.fontWeight = "600";
    cancelBtn.style.transition = "background-color 0.2s ease-in-out";
    cancelBtn.onmouseenter = () => (cancelBtn.style.background = "#da190b");
    cancelBtn.onmouseleave = () => (cancelBtn.style.background = "#f44336");

    popup.appendChild(saveBtn);
    popup.appendChild(cancelBtn);
    document.body.appendChild(popup);

    // Save note handler
    saveBtn.onclick = () => {
      const note = {
        url: window.location.href,
        text: text,
        timestamp: new Date().toISOString(),
      };
      chrome.runtime.sendMessage({ action: "saveNote", note });
      // Remove popup and clear selection
      popup.remove();
      selection.removeAllRanges();
      showToast("Note saved!");
    };

    cancelBtn.onclick = () => {
      popup.remove();
      selection.removeAllRanges();
    };

    // Position fix if popup goes outside viewport
    const popupRect = popup.getBoundingClientRect();
    if (popupRect.right > window.innerWidth) {
      popup.style.left = `${window.innerWidth - popupRect.width - 10}px`;
    }
    if (popupRect.bottom > window.innerHeight) {
      popup.style.top = `${rect.top - popupRect.height - 5}px`;
    }
  }

  document.addEventListener("mouseup", mouseUpHandler);

  // Save reference for cleanup
  window.noteModeCleanup = () => {
    document.removeEventListener("mouseup", mouseUpHandler);
    document.body.style.cursor = "";
    const popup = document.getElementById("note-taker-popup");
    if (popup) popup.remove();
    window.noteModeActive = false;
  };

  function showToast(message) {
    const toast = document.createElement("div");
    toast.textContent = message;
    toast.style.position = "fixed";
    toast.style.bottom = "20px";
    toast.style.right = "20px";
    toast.style.background = "rgba(0,0,0,0.8)";
    toast.style.color = "white";
    toast.style.padding = "10px 16px";
    toast.style.borderRadius = "8px";
    toast.style.zIndex = 2147483647;
    toast.style.fontFamily = "Segoe UI, Tahoma, Geneva, Verdana, sans-serif";
    toast.style.fontSize = "14px";
    toast.style.opacity = "0";
    toast.style.transition = "opacity 0.3s ease-in-out";
    document.body.appendChild(toast);

    requestAnimationFrame(() => {
      toast.style.opacity = "1";
    });
    setTimeout(() => {
      toast.style.opacity = "0";
      setTimeout(() => {
        toast.remove();
      }, 300);
    }, 1500);
  }
}

function disableNoteMode() {
  if (window.noteModeCleanup) {
    window.noteModeCleanup();
  }
}
