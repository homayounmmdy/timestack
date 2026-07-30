let timeEntries = [];
let totalMinutesGlobal = 0;
let editingId = null;
let openEntryId = null;

// Load data from local storage when the page loads
function loadFromLocalStorage() {
  const savedData = localStorage.getItem("timeEntries");
  if (savedData) {
    timeEntries = JSON.parse(savedData);
    // Recalculate total minutes
    totalMinutesGlobal = timeEntries.reduce(
      (total, entry) => total + entry.totalMinutes,
      0,
    );
  }
}

// Save data to local storage
function saveToLocalStorage() {
  localStorage.setItem("timeEntries", JSON.stringify(timeEntries));
}

function addTime() {
  const title = document.getElementById("title").value.trim();
  const hours = parseInt(document.getElementById("hours").value) || 0;
  const minutes = parseInt(document.getElementById("minutes").value) || 0;

  if (!title) {
    showAlert("Please enter a title for this time entry.");
    return;
  }

  if (hours === 0 && minutes === 0) {
    showAlert("Please enter a valid time.");
    return;
  }

  if (minutes > 59 || hours > 999) {
    showAlert("Invalid time values.");
    return;
  }

  // 🔄 EDIT MODE
  if (editingId !== null) {
    const entry = timeEntries.find((e) => e.id === editingId);

    // remove old total
    totalMinutesGlobal -= entry.totalMinutes;

    // update entry
    entry.title = title;
    entry.hours = hours;
    entry.minutes = minutes;
    entry.totalMinutes = hours * 60 + minutes;

    // add new total
    totalMinutesGlobal += entry.totalMinutes;

    editingId = null;
    document.querySelector(".btn").textContent = "Add Time";
  }
  // ➕ ADD MODE
  else {
    const entry = {
      id: Date.now(),
      title,
      hours,
      minutes,
      totalMinutes: hours * 60 + minutes,
    };

    timeEntries.push(entry);
    totalMinutesGlobal += entry.totalMinutes;
  }

  updateDisplay();
  clearInputs();
  saveToLocalStorage();
}

function deleteTime(id) {
  if (openEntryId === id) {
    openEntryId = null;
  }
  const entryIndex = timeEntries.findIndex((entry) => entry.id === id);
  if (entryIndex > -1) {
    totalMinutesGlobal -= timeEntries[entryIndex].totalMinutes;
    timeEntries.splice(entryIndex, 1);
    updateDisplay();
    saveToLocalStorage(); // Save after deleting
  }
}

function updateDisplay() {
  updateTotalTime();
  updateTimesList();
}

function updateTotalTime() {
  const hours = Math.floor(totalMinutesGlobal / 60);
  const minutes = totalMinutesGlobal % 60;
  document.getElementById("totalTime").textContent = `${hours
    .toString()
    .padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
}

function updateTimesList() {
  const listElement = document.getElementById("timesList");
  const clearBtn = document.getElementById("clearBtn");

  if (timeEntries.length === 0) {
    listElement.innerHTML =
      '<div class="empty-state">No time entries yet. Add some times to get started!</div>';
    clearBtn.style.display = "none";
  } else {
    listElement.innerHTML = timeEntries
      .map(
        (entry) => `
      <li class="time-entry" data-entryid="${entry.id}">
        <!-- Hidden backgrounds revealed during swipe -->
        <div class="swipe-bg swipe-bg-delete">
          <div class="swipe-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
          </div>
        </div>
        <div class="swipe-bg swipe-bg-edit">
          <div class="swipe-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
          </div>
        </div>
        
        <!-- Wrapper for the sliding content -->
        <div class="time-entry-content">
          <div class="time-entry-title">${entry.title}</div>
          <div class="time-entry-time">
            ${entry.hours.toString().padStart(2, "0")}:${entry.minutes.toString().padStart(2, "0")}
          </div>
          <button class="edit-btn" onclick="editTime(${entry.id})">✏️</button>
        <button class="delete-btn" onclick="deleteTime(${entry.id})">×</button>
        </div>
      </li>
    `,
      )
      .join("");
    clearBtn.style.display = "block";
  }
}

function editTime(id) {
  if (openEntryId !== null && openEntryId !== id) {
    const prevEntry = document.querySelector(
      `li[data-entryid="${openEntryId}"] .time-entry-content`,
    );
    if (prevEntry) {
      prevEntry.style.transition =
        "transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)";
      prevEntry.style.transform = `translateX(0)`;
    }
  }

  openEntryId = id;

  const entry = timeEntries.find((e) => e.id === id);
  if (!entry) return;

  document.getElementById("title").value = entry.title;
  document.getElementById("hours").value = entry.hours;
  document.getElementById("minutes").value = entry.minutes;

  editingId = id;
  document.querySelector(".btn").textContent = "Update Time";
}

function clearInputs() {
  document.getElementById("title").value = "";
  document.getElementById("hours").value = "";
  document.getElementById("minutes").value = "";
}

// Add keyboard support
document.addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    addTime();
  }
});

// New function for custom confirm dialog with Cancel button
function showCustomConfirm(message, onConfirm, onCancel) {
  const modal = document.getElementById("customAlert");
  const messageEl = document.getElementById("alertMessage");
  const content = modal.querySelector(".custom-alert-content");

  // Reset the content to its base structure
  resetModalContent(content);

  // Add icon
  const icon = document.createElement("span");
  icon.className = "custom-alert-icon";
  icon.textContent = "⏱️";
  content.insertBefore(icon, content.firstChild);

  // Add title
  const title = document.createElement("h3");
  title.textContent = "Confirm Action";
  content.insertBefore(title, messageEl);

  // Update message
  messageEl.textContent = message;

  // Create buttons container
  const buttonsContainer = document.createElement("div");
  buttonsContainer.className = "custom-alert-buttons";

  // Cancel button
  const cancelBtn = document.createElement("button");
  cancelBtn.className = "btn btn-cancel";
  cancelBtn.textContent = "Cancel";
  cancelBtn.type = "button";

  // Confirm button
  const confirmBtn = document.createElement("button");
  confirmBtn.className = "btn btn-confirm";
  confirmBtn.textContent = "Clear All";
  confirmBtn.type = "button";

  buttonsContainer.appendChild(cancelBtn);
  buttonsContainer.appendChild(confirmBtn);

  // Insert buttons after the message
  content.insertBefore(buttonsContainer, messageEl.nextSibling);

  // Show modal
  modal.classList.add("show");
  document.body.classList.add("modal-open");

  // Event handlers
  const closeModal = () => {
    modal.classList.remove("show");
    document.body.classList.remove("modal-open");
    window.removeEventListener("keydown", handleEsc);
    // Reset content after closing
    setTimeout(() => resetModalContent(content), 300);
  };

  const handleEsc = (e) => {
    if (e.key === "Escape") {
      closeModal();
    }
  };

  // Cancel button - just close
  cancelBtn.onclick = closeModal;

  // Confirm button - execute callback and close
  confirmBtn.onclick = () => {
    closeModal();
    if (onConfirm) onConfirm();
  };

  // Close on clicking outside
  modal.onclick = (e) => {
    if (e.target === modal) {
      closeModal();
    }
  };

  window.addEventListener("keydown", handleEsc);
}

// Helper function to reset modal content
function resetModalContent(content) {
  // Remove all children except the message paragraph
  const messageEl = content.querySelector("#alertMessage");
  content.innerHTML = "";
  content.appendChild(messageEl);
}

// Fixed showAlert function - prevents duplicate buttons
function showAlert(message) {
  const modal = document.getElementById("customAlert");
  const messageEl = document.getElementById("alertMessage");
  const content = modal.querySelector(".custom-alert-content");

  // Reset the content to its base structure
  resetModalContent(content);

  // Update message
  messageEl.textContent = message;

  // Create single OK button
  const okBtn = document.createElement("button");
  okBtn.className = "btn alert-btn";
  okBtn.textContent = "OK";
  okBtn.type = "button";
  content.appendChild(okBtn);

  // Show modal
  modal.classList.add("show");
  document.body.classList.add("modal-open");

  const closeModal = () => {
    modal.classList.remove("show");
    document.body.classList.remove("modal-open");
    window.removeEventListener("keydown", handleEsc);
    // Reset content after closing
    setTimeout(() => resetModalContent(content), 300);
  };

  const handleEsc = (e) => {
    if (e.key === "Escape") {
      closeModal();
    }
  };

  okBtn.onclick = closeModal;
  modal.onclick = (e) => {
    if (e.target === modal) {
      closeModal();
    }
  };

  window.addEventListener("keydown", handleEsc);
}

function clearAll() {
  showCustomConfirm(
    "This action cannot be undone. All time entries will be permanently deleted.",
    () => {
      timeEntries = [];
      totalMinutesGlobal = 0;
      updateDisplay();
      saveToLocalStorage();
      editingId = null;
      openEntryId = null;
      document.querySelector(".btn").textContent = "Add Time";
    },
  );
}

// register the service worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./serviceworker.js")
      .then(() => {
        console.log("✅ Service Worker registered");
      })
      .catch((err) => {
        console.error("❌ Service Worker registration failed:", err);
      });
  });
}

const timeEntriesList = document.getElementById("timesList");
let startX = 0;
let startY = 0;
let currentX = 0;
let isDragging = false;
let currentTimeEntry = null;
let currentContent = null;

// --- TOUCH EVENTS (Mobile) ---
timeEntriesList.addEventListener(
  "touchstart",
  (e) => {
    const touch = e.touches[0];
    startX = touch.clientX;
    startY = touch.clientY;
    currentTimeEntry = e.target.closest("li.time-entry");

    if (currentTimeEntry) {
      const currentId = Number(currentTimeEntry.getAttribute("data-entryid"));

      // 🔄 SNAP BACK PREVIOUS CARD IF USER TOUCHES A NEW ONE
      if (openEntryId !== null && openEntryId !== currentId) {
        const prevEntry = document.querySelector(
          `li[data-entryid="${openEntryId}"] .time-entry-content`,
        );
        if (prevEntry) {
          prevEntry.style.transition =
            "transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)";
          prevEntry.style.transform = `translateX(0)`;
        }
        openEntryId = null;
      }

      currentContent = currentTimeEntry.querySelector(".time-entry-content");
      isDragging = true;
      currentContent.style.transition = "none";
      currentContent.classList.add("is-dragging");
    }
  },
  { passive: true },
);

timeEntriesList.addEventListener(
  "touchmove",
  (e) => {
    if (!isDragging || !currentContent) return;

    const touch = e.touches[0];
    currentX = touch.clientX;
    const diffX = currentX - startX;
    const diffY = touch.clientY - startY;

    if (Math.abs(diffY) > Math.abs(diffX) && Math.abs(diffY) > 10) {
      isDragging = false;
      currentContent.style.transition = "transform 0.3s ease";
      currentContent.style.transform = `translateX(0)`;
      currentContent.classList.remove("is-dragging"); // Drop the card
      return;
    }

    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 10) {
      e.preventDefault();
    }

    let translateX = diffX;
    const maxDrag = 120;
    if (Math.abs(translateX) > maxDrag) {
      translateX = Math.sign(translateX) * maxDrag;
    }

    currentContent.style.transform = `translateX(${translateX}px)`;

    // --- VISUAL FEEDBACK: Trigger "active" state if threshold reached ---
    const deleteBg = currentTimeEntry.querySelector(".swipe-bg-delete");
    const editBg = currentTimeEntry.querySelector(".swipe-bg-edit");

    if (translateX > 60) {
      deleteBg.classList.add("active");
      editBg.classList.remove("active");
    } else if (translateX < -60) {
      editBg.classList.add("active");
      deleteBg.classList.remove("active");
    } else {
      deleteBg.classList.remove("active");
      editBg.classList.remove("active");
    }
  },
  { passive: false },
);

timeEntriesList.addEventListener("touchend", (e) => {
  if (!isDragging || !currentContent || !currentTimeEntry) return;

  isDragging = false;
  currentContent.classList.remove("is-dragging"); // Drop the card

  const endX = e.changedTouches[0].clientX;
  const diff = endX - startX;
  const threshold = 80;
  const entryId = Number(currentTimeEntry.getAttribute("data-entryid"));

  currentContent.style.transition =
    "transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)";

  // Clean up active states
  const deleteBg = currentTimeEntry.querySelector(".swipe-bg-delete");
  const editBg = currentTimeEntry.querySelector(".swipe-bg-edit");
  deleteBg.classList.remove("active");
  editBg.classList.remove("active");

  if (Math.abs(diff) > threshold) {
    if (diff > 0) {
      currentContent.style.transform = `translateX(100%)`;
      setTimeout(() => {
        deleteTime(entryId);
      }, 300);
    } else {
      currentContent.style.transform = `translateX(-100%)`;
      setTimeout(() => {
        editTime(entryId);
        setTimeout(() => {
          currentContent.style.transform = `translateX(0)`;
        }, 200);
      }, 300);
    }
  } else {
    currentContent.style.transform = `translateX(0)`;
  }

  currentTimeEntry = null;
  currentContent = null;
});

// --- MOUSE EVENTS (Desktop Testing) ---
timeEntriesList.addEventListener("mousedown", (e) => {
  startX = e.clientX;
  startY = e.clientY;
  currentTimeEntry = e.target.closest("li.time-entry");

  if (currentTimeEntry) {
    const currentId = Number(currentTimeEntry.getAttribute("data-entryid"));

    // 🔄 SNAP BACK PREVIOUS CARD IF USER TOUCHES A NEW ONE
    if (openEntryId !== null && openEntryId !== currentId) {
      const prevEntry = document.querySelector(
        `li[data-entryid="${openEntryId}"] .time-entry-content`,
      );
      if (prevEntry) {
        prevEntry.style.transition =
          "transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)";
        prevEntry.style.transform = `translateX(0)`;
      }
      openEntryId = null;
    }

    currentContent = currentTimeEntry.querySelector(".time-entry-content");
    isDragging = true;
    currentContent.style.transition = "none";
    currentContent.classList.add("is-dragging");
  }
});

function handleMouseMove(e) {
  if (!isDragging || !currentContent) return;

  currentX = e.clientX;
  const diffX = currentX - startX;
  const diffY = e.clientY - startY;

  if (Math.abs(diffY) > Math.abs(diffX) && Math.abs(diffY) > 10) {
    isDragging = false;
    currentContent.style.transition = "transform 0.3s ease";
    currentContent.style.transform = `translateX(0)`;
    currentContent.classList.remove("is-dragging"); // Drop the card
    return;
  }

  let translateX = diffX;
  const maxDrag = 120;
  if (Math.abs(translateX) > maxDrag) {
    translateX = Math.sign(translateX) * maxDrag;
  }

  currentContent.style.transform = `translateX(${translateX}px)`;

  // --- VISUAL FEEDBACK: Trigger "active" state if threshold reached ---
  const deleteBg = currentTimeEntry.querySelector(".swipe-bg-delete");
  const editBg = currentTimeEntry.querySelector(".swipe-bg-edit");

  if (translateX > 60) {
    deleteBg.classList.add("active");
    editBg.classList.remove("active");
  } else if (translateX < -60) {
    editBg.classList.add("active");
    deleteBg.classList.remove("active");
  } else {
    deleteBg.classList.remove("active");
    editBg.classList.remove("active");
  }
}

function handleMouseUp(e) {
  if (!isDragging || !currentContent || !currentTimeEntry) return;

  isDragging = false;
  currentContent.classList.remove("is-dragging"); // Drop the card

  const endX = e.clientX;
  const diff = endX - startX;
  const threshold = 80;
  const entryId = Number(currentTimeEntry.getAttribute("data-entryid"));

  currentContent.style.transition =
    "transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)";

  // Clean up active states
  const deleteBg = currentTimeEntry.querySelector(".swipe-bg-delete");
  const editBg = currentTimeEntry.querySelector(".swipe-bg-edit");
  deleteBg.classList.remove("active");
  editBg.classList.remove("active");

  if (Math.abs(diff) > threshold) {
    if (diff > 0) {
      currentContent.style.transform = `translateX(100%)`;
      setTimeout(() => {
        deleteTime(entryId);
      }, 300);
    } else {
      currentContent.style.transform = `translateX(-100%)`;
      setTimeout(() => {
        editTime(entryId);
        setTimeout(() => {
          currentContent.style.transform = `translateX(0)`;
        }, 200);
      }, 300);
    }
  } else {
    currentContent.style.transform = `translateX(0)`;
  }

  currentTimeEntry = null;
  currentContent = null;

  document.removeEventListener("mousemove", handleMouseMove);
  document.removeEventListener("mouseup", handleMouseUp);
}

// --- TIMER STATE ---
let timerInterval = null;
let timerStartTime = 0;
let elapsedSeconds = 0;
let isTimerRunning = false;



// --- MODE TOGGLE ---
function setMode(mode) {
  const timerSection = document.getElementById("timerSection");
  const manualSection = document.getElementById("manualSection");
  const timerBtn = document.getElementById("timerModeBtn");
  const manualBtn = document.getElementById("manualModeBtn");

  if (mode === "timer") {
    timerSection.style.display = "block";
    manualSection.style.display = "none";
    timerBtn.classList.add("active");
    manualBtn.classList.remove("active");
  } else {
    // Auto-pause timer if user switches to manual to prevent data loss
    if (isTimerRunning) pauseTimer(); 
    timerSection.style.display = "none";
    manualSection.style.display = "block";
    timerBtn.classList.remove("active");
    manualBtn.classList.add("active");
  }
}

// --- TIMER FUNCTIONS ---
function startTimer() {
  if (isTimerRunning) return;
  
  isTimerRunning = true;
  timerStartTime = Date.now() - (elapsedSeconds * 1000);
  
  document.getElementById("startBtn").style.display = "none";
  document.getElementById("pauseBtn").style.display = "inline-block";
  document.getElementById("saveTimerBtn").style.display = "none";
  document.getElementById("discardBtn").style.display = "none";

  saveTimerState(); // Persist state
  
  timerInterval = setInterval(() => {
    elapsedSeconds = Math.floor((Date.now() - timerStartTime) / 1000);
    document.getElementById("timerDisplay").textContent = formatTime(elapsedSeconds);
  }, 1000);
}

function pauseTimer() {
  if (!isTimerRunning) return;
  
  isTimerRunning = false;
  clearInterval(timerInterval);
  elapsedSeconds = Math.floor((Date.now() - timerStartTime) / 1000);
  
  document.getElementById("startBtn").style.display = "inline-block";
  document.getElementById("startBtn").textContent = "Resume";
  document.getElementById("pauseBtn").style.display = "none";
  document.getElementById("saveTimerBtn").style.display = "inline-block";
  document.getElementById("discardBtn").style.display = "inline-block";

  saveTimerState();
}

function saveTimerEntry() {
  const title = document.getElementById("timerTitle").value.trim() || "Untimed Task";
  const totalMinutes = Math.ceil(elapsedSeconds / 60); // Round up to nearest minute

  if (totalMinutes === 0) {
    showAlert("Please let the timer run for at least 1 minute.");
    return;
  }

  addEntryToState(title, totalMinutes);
  resetTimerUI();
}

function discardTimer() {
  resetTimerUI();
}

function resetTimerUI() {
  clearInterval(timerInterval);
  isTimerRunning = false;
  elapsedSeconds = 0;
  timerStartTime = 0;
  
  document.getElementById("timerDisplay").textContent = "00:00:00";
  document.getElementById("timerTitle").value = "";
  document.getElementById("startBtn").style.display = "inline-block";
  document.getElementById("startBtn").textContent = "Start";
  document.getElementById("pauseBtn").style.display = "none";
  document.getElementById("saveTimerBtn").style.display = "none";
  document.getElementById("discardBtn").style.display = "none";
  
  localStorage.removeItem("timerState");
  document.title = "TimeStack"; // Reset tab title
}

function formatTime(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600).toString().padStart(2, "0");
  const m = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, "0");
  const s = (totalSeconds % 60).toString().padStart(2, "0");
  return `${h}:${m}:${s}`;
}

// --- BACKGROUND OPTIMIZATION & PERSISTENCE ---
function saveTimerState() {
  const state = {
    isRunning: isTimerRunning,
    startTime: timerStartTime,
    elapsed: elapsedSeconds
  };
  localStorage.setItem("timerState", JSON.stringify(state));
}

function resumeTimerFromStorage() {
  const saved = localStorage.getItem("timerState");
  if (saved) {
    const state = JSON.parse(saved);
    if (state.isRunning) {
      isTimerRunning = true;
      timerStartTime = state.startTime;
      elapsedSeconds = state.elapsed;
      
      // UI updates
      document.getElementById("startBtn").style.display = "none";
      document.getElementById("pauseBtn").style.display = "inline-block";
      
      timerInterval = setInterval(() => {
        elapsedSeconds = Math.floor((Date.now() - timerStartTime) / 1000);
        document.getElementById("timerDisplay").textContent = formatTime(elapsedSeconds);
      }, 1000);
    }
  }
}

function setupVisibilityReminders() {
  // 🚀 Updates browser tab title when user switches tabs, acting as a lightweight reminder
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && isTimerRunning) {
      document.title = `⏱️ ${formatTime(elapsedSeconds)} - TimeStack`;
    } else {
      document.title = "TimeStack";
    }
  });

  // 🚀 Warns user if they try to close the tab while timer is running
  window.addEventListener("beforeunload", (e) => {
    if (isTimerRunning) {
      e.preventDefault();
      e.returnValue = "Your timer is still running. Are you sure you want to leave?";
    }
  });
}

// --- EXISTING FUNCTIONS (Updated to share logic) ---
function addManualTime() {
  const title = document.getElementById("title").value.trim();
  const hours = parseInt(document.getElementById("hours").value) || 0;
  const minutes = parseInt(document.getElementById("minutes").value) || 0;

  if (!title) {
    showAlert("Please enter a title for this time entry.");
    return;
  }
  if (hours === 0 && minutes === 0) {
    showAlert("Please enter a valid time.");
    return;
  }
  if (minutes > 59 || hours > 999) {
    showAlert("Invalid time values.");
    return;
  }

  addEntryToState(title, hours * 60 + minutes);
  
  // Clear manual inputs
  document.getElementById("title").value = "";
  document.getElementById("hours").value = "";
  document.getElementById("minutes").value = "";
}

// Shared function to add entry to state, update UI, and save
function addEntryToState(title, totalMinutes) {
  // Handle edit mode if active
  if (editingId !== null) {
    const entry = timeEntries.find((e) => e.id === editingId);
    totalMinutes -= entry.totalMinutes; // Remove old
    entry.title = title;
    entry.totalMinutes = totalMinutes;
    entry.hours = Math.floor(totalMinutes / 60);
    entry.minutes = totalMinutes % 60;
    editingId = null;
    document.querySelector(".btn").textContent = "Add Time"; // Reset manual button text
  } else {
    timeEntries.push({
      id: Date.now(),
      title,
      hours: Math.floor(totalMinutes / 60),
      minutes: totalMinutes % 60,
      totalMinutes,
    });
  }

  // Recalculate total safely
  totalMinutesGlobal = timeEntries.reduce((total, entry) => total + entry.totalMinutes, 0);
  
  updateDisplay();
  saveToLocalStorage();
}

// Initialize the app
function init() {
  loadFromLocalStorage();
  updateDisplay();
  resumeTimerFromStorage();
  setupVisibilityReminders();
}

// Call init when the page loads
window.onload = init;
