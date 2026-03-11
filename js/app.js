/**
 * To-Do List Life Dashboard - Combined Application File
 * 
 * This file combines all core modules:
 * - StorageAdapter: Local Storage wrapper with error handling
 * - StateManager: Centralized state management with persistence
 * - Utils: Shared helper functions
 * 
 * All modules are included in a single file for simplified deployment.
 */

// ============================================================================
// STORAGE ADAPTER
// ============================================================================

/**
 * StorageAdapter - Local Storage wrapper with error handling and validation
 */
class StorageAdapter {
  /**
   * Check if Local Storage is available in the current browser
   * @returns {boolean} True if Local Storage is available and functional
   */
  static isAvailable() {
    try {
      const testKey = '__storage_test__';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
      return true;
    } catch (error) {
      console.warn('Local Storage is not available:', error);
      return false;
    }
  }

  /**
   * Save data to Local Storage with JSON serialization
   * @param {string} key - Storage key
   * @param {any} value - Value to store (will be JSON serialized)
   * @returns {boolean} True if save was successful, false otherwise
   */
  static save(key, value) {
    try {
      const serialized = JSON.stringify(value);
      localStorage.setItem(key, serialized);
      return true;
    } catch (error) {
      console.error(`Failed to save data for key "${key}":`, error);
      return false;
    }
  }

  /**
   * Load and parse data from Local Storage
   * @param {string} key - Storage key
   * @returns {any|null} Parsed data if successful, null on failure
   */
  static load(key) {
    try {
      const serialized = localStorage.getItem(key);
      
      if (serialized === null) {
        return null;
      }

      const parsed = JSON.parse(serialized);
      return parsed;
    } catch (error) {
      console.error(`Failed to load data for key "${key}":`, error);
      return null;
    }
  }

  /**
   * Remove data from Local Storage
   * @param {string} key - Storage key to remove
   * @returns {boolean} True if removal was successful, false otherwise
   */
  static remove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Failed to remove data for key "${key}":`, error);
      return false;
    }
  }

  /**
   * Clear all data from Local Storage
   * @returns {boolean} True if clear was successful, false otherwise
   */
  static clear() {
    try {
      localStorage.clear();
      return true;
    } catch (error) {
      console.error('Failed to clear Local Storage:', error);
      return false;
    }
  }
}

// ============================================================================
// UTILS
// ============================================================================

/**
 * Format seconds to MM:SS format
 * @param {number} seconds - Number of seconds to format
 * @returns {string} Formatted time string (MM:SS)
 */
function formatTime(seconds) {
  const totalSeconds = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(totalSeconds / 60);
  const remainingSeconds = totalSeconds % 60;
  const minutesStr = String(minutes).padStart(2, '0');
  const secondsStr = String(remainingSeconds).padStart(2, '0');
  return `${minutesStr}:${secondsStr}`;
}

/**
 * Validate text input with length constraints
 * @param {string} text - Text to validate
 * @param {number} minLength - Minimum length (after trimming)
 * @param {number} maxLength - Maximum length (after trimming)
 * @returns {Object} Validation result
 */
function validateText(text, minLength = 1, maxLength = Infinity) {
  if (typeof text !== 'string') {
    return { valid: false, value: '', error: 'Text must be a string' };
  }

  const trimmed = text.trim();

  if (trimmed.length < minLength) {
    return {
      valid: false,
      value: trimmed,
      error: minLength === 1 ? 'Text cannot be empty' : `Text must be at least ${minLength} characters`
    };
  }

  if (trimmed.length > maxLength) {
    return { valid: false, value: trimmed, error: `Text must be ${maxLength} characters or less` };
  }

  return { valid: true, value: trimmed, error: null };
}

/**
 * Validate task text (1-500 characters)
 */
function validateTaskText(text) {
  return validateText(text, 1, 500);
}

/**
 * Validate note text (1-1000 characters)
 */
function validateNoteText(text) {
  return validateText(text, 1, 1000);
}

/**
 * Generate a unique ID using timestamp and random component
 * @returns {string} Unique identifier
 */
function generateId() {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `${timestamp}-${random}`;
}

/**
 * Generate a UUID v4
 * @returns {string} UUID string
 */
function generateUUID() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

/**
 * Detect browser name and version
 * @returns {Object} Browser information
 */
function detectBrowser() {
  const ua = navigator.userAgent;
  let name = 'Unknown';
  let version = 'Unknown';

  if (/Chrome\/(\d+)/.test(ua) && !/Edg\//.test(ua)) {
    name = 'Chrome';
    version = RegExp.$1;
  } else if (/Edg\/(\d+)/.test(ua)) {
    name = 'Edge';
    version = RegExp.$1;
  } else if (/Firefox\/(\d+)/.test(ua)) {
    name = 'Firefox';
    version = RegExp.$1;
  } else if (/Safari\//.test(ua) && !/Chrome/.test(ua)) {
    name = 'Safari';
    if (/Version\/(\d+)/.test(ua)) {
      version = RegExp.$1;
    }
  }

  return { name, version };
}

/**
 * Check if browser supports required features
 * @returns {Object} Compatibility check result
 */
function checkBrowserCompatibility() {
  const missingFeatures = [];

  if (typeof localStorage === 'undefined') missingFeatures.push('Local Storage');
  if (typeof Promise === 'undefined') missingFeatures.push('Promises');
  if (typeof Array.prototype.find === 'undefined') missingFeatures.push('Array.prototype.find');
  if (typeof Object.assign === 'undefined') missingFeatures.push('Object.assign');
  if (typeof document.querySelector === 'undefined') missingFeatures.push('querySelector');

  const browserInfo = detectBrowser();

  return {
    isCompatible: missingFeatures.length === 0,
    missingFeatures,
    browserInfo
  };
}

/**
 * Check if browser meets minimum version requirements
 * @returns {boolean} True if browser meets requirements
 */
function isBrowserSupported() {
  const { name, version } = detectBrowser();
  const versionNum = parseInt(version, 10);

  const minVersions = {
    'Chrome': 90,
    'Firefox': 88,
    'Safari': 14,
    'Edge': 90
  };

  if (name in minVersions) {
    return versionNum >= minVersions[name];
  }

  return checkBrowserCompatibility().isCompatible;
}

/**
 * Get browser compatibility warning message
 * @returns {string|null} Warning message or null if browser is supported
 */
function getBrowserWarning() {
  if (isBrowserSupported()) {
    return null;
  }

  const { name, version } = detectBrowser();
  
  return `Your browser (${name} ${version}) may not be fully supported. ` +
         'Please use Chrome 90+, Firefox 88+, Safari 14+, or Edge 90+ for the best experience.';
}

// ============================================================================
// STATE MANAGER
// ============================================================================

const STORAGE_KEY = 'todoLifeDashboard';
const STORAGE_VERSION = '1.0';

/**
 * StateManager - Centralized state management with automatic persistence
 */
class StateManager {
  constructor() {
    this.subscribers = {};
    this.state = this.loadState();
  }

  loadState() {
    if (!StorageAdapter.isAvailable()) {
      console.warn('Local Storage unavailable, using in-memory state only');
      return this.getDefaultState();
    }

    const stored = StorageAdapter.load(STORAGE_KEY);
    
    if (!stored || !stored.data || stored.version !== STORAGE_VERSION) {
      return this.getDefaultState();
    }

    return stored.data;
  }

  getDefaultState() {
    return {
      userName: '',
      tasks: [],
      notes: [],
      links: [],
      timer: {
        duration: 1500,
        remaining: 1500,
        isRunning: false,
        isPaused: false
      },
      customization: {
        backgroundColor: '#ffffff',
        textColor: '#000000',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '16px',
        componentVisibility: {
          greeting: true,
          timer: true,
          todo: true,
          quick: true
        }
      }
    };
  }

  get(key) {
    return this.state[key];
  }

  set(key, value) {
    this.state[key] = value;
    this.persistState();
    this.notifySubscribers(key, value);
  }

  persistState() {
    if (!StorageAdapter.isAvailable()) {
      return;
    }

    const storageData = {
      version: STORAGE_VERSION,
      lastModified: Date.now(),
      data: this.state
    };

    StorageAdapter.save(STORAGE_KEY, storageData);
  }

  subscribe(key, callback) {
    if (!this.subscribers[key]) {
      this.subscribers[key] = [];
    }

    this.subscribers[key].push(callback);

    return () => {
      this.subscribers[key] = this.subscribers[key].filter(cb => cb !== callback);
    };
  }

  notifySubscribers(key, value) {
    if (this.subscribers[key]) {
      this.subscribers[key].forEach(callback => {
        try {
          callback(value);
        } catch (error) {
          console.error(`Error in subscriber callback for key "${key}":`, error);
        }
      });
    }
  }

  exportData() {
    const exportData = {
      version: STORAGE_VERSION,
      exportedAt: Date.now(),
      data: this.state
    };

    return JSON.stringify(exportData, null, 2);
  }

  importData(jsonString) {
    try {
      const imported = JSON.parse(jsonString);

      if (!imported.data || typeof imported.data !== 'object') {
        console.error('Invalid import data structure');
        return false;
      }

      const requiredKeys = ['userName', 'tasks', 'notes', 'timer', 'customization'];
      for (const key of requiredKeys) {
        if (!(key in imported.data)) {
          console.error(`Missing required key in import data: ${key}`);
          return false;
        }
      }

      this.state = imported.data;
      this.persistState();

      Object.keys(this.state).forEach(key => {
        this.notifySubscribers(key, this.state[key]);
      });

      return true;
    } catch (error) {
      console.error('Failed to import data:', error);
      return false;
    }
  }

  isStorageAvailable() {
    return StorageAdapter.isAvailable();
  }
}


// ============================================================================
// GREETING COMPONENT
// ============================================================================

/**
 * GreetingComponent - Time-based greeting display with user name management
 */
class GreetingComponent {
  constructor(stateManager, containerId) {
    this.stateManager = stateManager;
    this.container = document.getElementById(containerId);
    
    if (!this.container) {
      console.error(`Container with ID "${containerId}" not found`);
      return;
    }

    this.stateManager.subscribe('userName', () => {
      this.render();
    });

    this.render();
  }

  getGreetingText() {
    const hour = new Date().getHours();
    
    if (hour >= 5 && hour < 12) {
      return 'Good morning';
    } else if (hour >= 12 && hour < 17) {
      return 'Good afternoon';
    } else if (hour >= 17 && hour < 21) {
      return 'Good evening';
    } else {
      return 'Good night';
    }
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  render() {
    const userName = this.stateManager.get('userName');
    const displayName = userName ? this.escapeHtml(userName) : 'Guest';

    // Update the card heading with time-based greeting
    const greetingHeading = document.getElementById('greeting-heading');
    if (greetingHeading) {
      greetingHeading.textContent = this.getGreetingText();
    }

    this.container.innerHTML = `
      <div class="greeting-display">
        <p class="text-xl md:text-2xl font-medium mb-4"><strong>${displayName}</strong></p>
        
        <div class="name-input-section" id="name-input-section" style="display: none;">
          <label for="user-name-input" class="block text-sm font-medium mb-2">
            Update your name:
          </label>
          <div class="flex gap-2">
            <input 
              type="text" 
              id="user-name-input" 
              class="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Your name"
              maxlength="50"
              aria-label="User name input"
              value="${this.escapeHtml(userName || '')}"
            />
            <button 
              id="save-name-btn" 
              class="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Save name"
            >
              Save
            </button>
            <button 
              id="cancel-name-btn" 
              class="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500"
              aria-label="Cancel"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    `;

    this.attachEventListeners();
  }

  attachEventListeners() {
    const editBtn = document.getElementById('edit-name-btn-header');
    const input = document.getElementById('user-name-input');
    const saveButton = document.getElementById('save-name-btn');
    const cancelButton = document.getElementById('cancel-name-btn');
    const inputSection = document.getElementById('name-input-section');

    if (editBtn) {
      editBtn.addEventListener('click', () => {
        inputSection.style.display = 'block';
        input.focus();
      });
    }

    if (cancelButton) {
      cancelButton.addEventListener('click', () => {
        inputSection.style.display = 'none';
      });
    }

    if (!input || !saveButton) {
      return;
    }

    saveButton.addEventListener('click', () => {
      this.setName(input.value);
      inputSection.style.display = 'none';
    });

    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.setName(input.value);
        inputSection.style.display = 'none';
      }
    });
  }

  setName(name) {
    if (name.length > 50) {
      console.warn('Name must be 50 characters or less');
      return;
    }
    
    const trimmedName = name.trim();
    this.stateManager.set('userName', trimmedName);
  }
}

// ============================================================================
// FOCUS TIMER COMPONENT
// ============================================================================

/**
 * FocusTimerComponent - Countdown timer with state management
 */
class FocusTimerComponent {
  constructor(stateManager, containerId) {
    this.stateManager = stateManager;
    this.containerId = containerId;
    this.intervalId = null;
    
    this.stateManager.subscribe('timer', (timerState) => {
      this.onStateChange(timerState);
    });
  }

  setDuration(minutes) {
    if (typeof minutes !== 'number' || isNaN(minutes)) {
      return { valid: false, error: 'Duration must be a number' };
    }

    if (minutes < 1 || minutes > 120) {
      return { valid: false, error: 'Duration must be between 1 and 120 minutes' };
    }

    const seconds = Math.floor(minutes * 60);

    this.stateManager.set('timer', {
      duration: seconds,
      remaining: seconds,
      isRunning: false,
      isPaused: false
    });

    return { valid: true, error: null };
  }

  start() {
    const timer = this.stateManager.get('timer');

    if (timer.isRunning) {
      return;
    }

    this.stateManager.set('timer', {
      ...timer,
      isRunning: true,
      isPaused: false
    });

    this.startInterval();
  }

  pause() {
    const timer = this.stateManager.get('timer');

    if (!timer.isRunning || timer.isPaused) {
      return;
    }

    this.stateManager.set('timer', {
      ...timer,
      isRunning: false,
      isPaused: true
    });

    this.stopInterval();
  }

  resume() {
    const timer = this.stateManager.get('timer');

    if (!timer.isPaused) {
      return;
    }

    this.stateManager.set('timer', {
      ...timer,
      isRunning: true,
      isPaused: false
    });

    this.startInterval();
  }

  reset() {
    this.stopInterval();

    this.stateManager.set('timer', {
      duration: 0,
      remaining: 0,
      isRunning: false,
      isPaused: false
    });
  }

  tick() {
    const timer = this.stateManager.get('timer');
    const newRemaining = Math.max(0, timer.remaining - 1);

    if (newRemaining === 0) {
      this.onComplete();
      return;
    }

    this.stateManager.set('timer', {
      ...timer,
      remaining: newRemaining
    });
  }

  onComplete() {
    const timer = this.stateManager.get('timer');
    this.stopInterval();

    this.stateManager.set('timer', {
      ...timer,
      remaining: 0,
      isRunning: false,
      isPaused: false
    });

    this.notifyComplete();
  }

  startInterval() {
    this.stopInterval();
    this.intervalId = setInterval(() => {
      this.tick();
    }, 1000);
  }

  stopInterval() {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  notifyComplete() {
    console.log('Timer completed!');
  }

  onStateChange(timerState) {
    const container = document.getElementById(this.containerId);
    if (container) {
      const display = container.querySelector('.timer-display');
      if (display) {
        display.textContent = formatTime(timerState.remaining);
      }
      this.updateButtonStates();
    }
  }

  updateDisplay(container, timerState) {
    let display = container.querySelector('.timer-display');
    if (!display) {
      display = document.createElement('div');
      display.className = 'timer-display';
      container.appendChild(display);
    }

    display.textContent = formatTime(timerState.remaining);
  }

  getState() {
    const timer = this.stateManager.get('timer');

    if (timer.remaining === 0) {
      return 'complete';
    } else if (timer.isRunning) {
      return 'running';
    } else if (timer.isPaused) {
      return 'paused';
    } else {
      return 'idle';
    }
  }

  getFormattedTime() {
    const timer = this.stateManager.get('timer');
    return formatTime(timer.remaining);
  }

  render() {
    const container = document.getElementById(this.containerId);
    if (!container) {
      console.error(`Container element with ID "${this.containerId}" not found`);
      return;
    }

    const timer = this.stateManager.get('timer');
    
    // Check if timer has been set
    if (!timer || timer.duration === 0) {
      container.innerHTML = `
        <div class="timer-placeholder">
          <p>No timer set</p>
          <button class="edit-timer-btn" onclick="window.openTimerModal()" title="Set Timer">✏️</button>
          <p style="font-size: 0.875rem; color: var(--color-gray-500); margin-top: 0.5rem;">Click ✏️ to set timer (in minutes)</p>
        </div>
      `;
      return;
    }
    
    // Create timer display with edit button
    container.innerHTML = `
      <button class="edit-timer-btn-header" onclick="window.openTimerModal()" title="Edit Timer">✏️</button>
      <div class="timer-display">${formatTime(timer.remaining)}</div>
      <div class="timer-controls">
        <button id="timer-start-btn" class="btn-primary">Start</button>
        <button id="timer-pause-btn" class="btn-secondary">Pause</button>
        <button id="timer-resume-btn" class="btn-secondary" style="display: none;">Resume</button>
        <button id="timer-stop-btn" class="btn-danger">Stop</button>
        <button id="timer-reset-btn" class="btn-secondary">Reset</button>
      </div>
    `;

    // Attach event listeners
    this.attachTimerControls();
    this.updateButtonStates();
  }

  attachTimerControls() {
    const startBtn = document.getElementById('timer-start-btn');
    const pauseBtn = document.getElementById('timer-pause-btn');
    const resumeBtn = document.getElementById('timer-resume-btn');
    const stopBtn = document.getElementById('timer-stop-btn');
    const resetBtn = document.getElementById('timer-reset-btn');

    if (startBtn) startBtn.addEventListener('click', () => {
      this.start();
      this.updateButtonStates();
    });

    if (pauseBtn) pauseBtn.addEventListener('click', () => {
      this.pause();
      this.updateButtonStates();
    });

    if (resumeBtn) resumeBtn.addEventListener('click', () => {
      this.resume();
      this.updateButtonStates();
    });

    if (stopBtn) stopBtn.addEventListener('click', () => {
      this.reset();
      this.stopInterval();
      this.updateButtonStates();
    });

    if (resetBtn) resetBtn.addEventListener('click', () => {
      this.reset();
      this.updateButtonStates();
    });
  }

  updateButtonStates() {
    const timer = this.stateManager.get('timer');
    const startBtn = document.getElementById('timer-start-btn');
    const pauseBtn = document.getElementById('timer-pause-btn');
    const resumeBtn = document.getElementById('timer-resume-btn');

    if (!startBtn || !pauseBtn || !resumeBtn) return;

    if (timer.isRunning) {
      startBtn.style.display = 'none';
      pauseBtn.style.display = 'inline-block';
      resumeBtn.style.display = 'none';
    } else if (timer.isPaused) {
      startBtn.style.display = 'none';
      pauseBtn.style.display = 'none';
      resumeBtn.style.display = 'inline-block';
    } else {
      startBtn.style.display = 'inline-block';
      pauseBtn.style.display = 'none';
      resumeBtn.style.display = 'none';
    }
  }
}

// ============================================================================
// TODO LIST COMPONENT
// ============================================================================

/**
 * TodoListComponent - Task management with completion tracking
 */
class TodoListComponent {
  constructor(stateManager, containerId) {
    this.stateManager = stateManager;
    this.containerId = containerId;
    this.container = null;
    this.currentSort = 'date';

    this.unsubscribe = this.stateManager.subscribe('tasks', () => {
      this.render();
    });
  }

  render() {
    this.container = document.getElementById(this.containerId);
    if (!this.container) {
      console.error(`Container element with ID "${this.containerId}" not found`);
      return;
    }

    const tasks = this.getTasks();
    this.container.innerHTML = '';

    // Add + button in header (will be positioned by CSS)
    const todoSection = document.getElementById('todo-section');
    if (todoSection) {
      // Remove existing button if any
      const existingBtn = todoSection.querySelector('.add-task-btn-header');
      if (existingBtn) {
        existingBtn.remove();
      }
      // Add new button to section header
      const addBtn = document.createElement('button');
      addBtn.className = 'add-task-btn-header';
      addBtn.textContent = '+';
      addBtn.title = 'Add Task';
      addBtn.onclick = () => window.openTaskModal();
      todoSection.insertBefore(addBtn, todoSection.querySelector('h2').nextSibling);
    }

    const sortControls = this.createSortControls();
    this.container.appendChild(sortControls);

    if (tasks.length === 0) {
      const placeholder = document.createElement('div');
      placeholder.className = 'no-data-placeholder';
      placeholder.innerHTML = '<p>No data, click + to add data</p>';
      this.container.appendChild(placeholder);
    } else {
      const taskTable = this.createTaskTable(tasks);
      this.container.appendChild(taskTable);
    }
  }

  createInputForm() {
    const form = document.createElement('form');
    form.className = 'todo-input-form mb-4';
    
    const inputGroup = document.createElement('div');
    inputGroup.className = 'flex gap-2';
    inputGroup.style.flexWrap = 'wrap';
    inputGroup.style.alignItems = 'flex-end';

    const taskNameDiv = document.createElement('div');
    taskNameDiv.style.flex = '1';
    taskNameDiv.style.minWidth = '200px';
    const taskLabel = document.createElement('label');
    taskLabel.textContent = 'Task Name';
    taskLabel.style.display = 'block';
    taskLabel.style.fontSize = '0.875rem';
    taskLabel.style.marginBottom = '0.25rem';
    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Enter task...';
    input.id = 'task-name-input';
    input.maxLength = 500;
    taskNameDiv.appendChild(taskLabel);
    taskNameDiv.appendChild(input);

    const urgencyDiv = document.createElement('div');
    const urgencyLabel = document.createElement('label');
    urgencyLabel.textContent = 'Urgency';
    urgencyLabel.style.display = 'block';
    urgencyLabel.style.fontSize = '0.875rem';
    urgencyLabel.style.marginBottom = '0.25rem';
    const urgencySelect = document.createElement('select');
    urgencySelect.className = 'urgency-select';
    urgencySelect.id = 'task-urgency-select';
    urgencySelect.innerHTML = `
      <option value="low">Low</option>
      <option value="mid" selected>Medium</option>
      <option value="high">High</option>
    `;
    urgencyDiv.appendChild(urgencyLabel);
    urgencyDiv.appendChild(urgencySelect);

    const deadlineDiv = document.createElement('div');
    const deadlineLabel = document.createElement('label');
    deadlineLabel.textContent = 'Deadline';
    deadlineLabel.style.display = 'block';
    deadlineLabel.style.fontSize = '0.875rem';
    deadlineLabel.style.marginBottom = '0.25rem';
    const deadlineInput = document.createElement('input');
    deadlineInput.type = 'date';
    deadlineInput.id = 'task-deadline-input';
    deadlineDiv.appendChild(deadlineLabel);
    deadlineDiv.appendChild(deadlineInput);

    const button = document.createElement('button');
    button.type = 'submit';
    button.textContent = 'Add Task';
    button.className = 'btn-primary';

    const warningDiv = document.createElement('div');
    warningDiv.id = 'duplicate-warning';
    warningDiv.style.display = 'none';
    warningDiv.className = 'duplicate-warning';

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const result = this.addTask(input.value, urgencySelect.value, deadlineInput.value);
      
      if (result.success) {
        input.value = '';
        urgencySelect.value = 'mid';
        deadlineInput.value = '';
        warningDiv.style.display = 'none';
      } else if (result.duplicate) {
        warningDiv.textContent = '⚠️ This task already exists!';
        warningDiv.style.display = 'block';
        setTimeout(() => {
          warningDiv.style.display = 'none';
        }, 3000);
      }
    });

    inputGroup.appendChild(taskNameDiv);
    inputGroup.appendChild(urgencyDiv);
    inputGroup.appendChild(deadlineDiv);
    inputGroup.appendChild(button);
    form.appendChild(inputGroup);
    form.appendChild(warningDiv);

    return form;
  }

  createTaskTable(tasks) {
    const tableContainer = document.createElement('div');
    tableContainer.className = 'table-container';

    const table = document.createElement('table');
    table.className = 'task-table';

    // Create header
    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');
    
    const checkboxTh = document.createElement('th');
    checkboxTh.style.width = '40px';
    const selectAllCheckbox = document.createElement('input');
    selectAllCheckbox.type = 'checkbox';
    selectAllCheckbox.id = 'select-all-tasks';
    selectAllCheckbox.addEventListener('change', (e) => {
      this.toggleAllTasks(e.target.checked);
    });
    checkboxTh.appendChild(selectAllCheckbox);

    const nameTh = document.createElement('th');
    nameTh.textContent = 'Task Name';

    const urgencyTh = document.createElement('th');
    urgencyTh.textContent = 'Urgency';
    urgencyTh.style.width = '100px';

    const deadlineTh = document.createElement('th');
    deadlineTh.textContent = 'Deadline';
    deadlineTh.style.width = '120px';

    const actionsTh = document.createElement('th');
    actionsTh.textContent = 'Actions';
    actionsTh.style.width = '80px';

    headerRow.appendChild(checkboxTh);
    headerRow.appendChild(nameTh);
    headerRow.appendChild(urgencyTh);
    headerRow.appendChild(deadlineTh);
    headerRow.appendChild(actionsTh);
    thead.appendChild(headerRow);

    // Create body
    const tbody = document.createElement('tbody');
    const sortedTasks = this.getSortedTasks(tasks);

    sortedTasks.forEach(task => {
      const row = this.createTaskRow(task);
      tbody.appendChild(row);
    });

    table.appendChild(thead);
    table.appendChild(tbody);
    tableContainer.appendChild(table);

    return tableContainer;
  }

  createTaskRow(task) {
    const row = document.createElement('tr');
    row.dataset.taskId = task.id;

    // Checkbox cell
    const checkboxTd = document.createElement('td');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.completed;
    checkbox.addEventListener('change', () => {
      this.toggleTask(task.id);
    });
    checkboxTd.appendChild(checkbox);

    // Task name cell
    const nameTd = document.createElement('td');
    const nameSpan = document.createElement('span');
    nameSpan.className = 'task-name editable';
    nameSpan.textContent = task.text;
    if (task.completed) {
      nameSpan.classList.add('completed');
    }
    
    // Make task name editable on click
    nameSpan.addEventListener('click', () => {
      if (task.completed) return; // Don't edit completed tasks
      
      const input = document.createElement('input');
      input.type = 'text';
      input.value = task.text;
      input.className = 'task-name-input';
      input.maxLength = 500;
      
      const saveEdit = () => {
        const newText = input.value.trim();
        if (newText && newText !== task.text) {
          this.updateTaskText(task.id, newText);
        } else {
          nameSpan.textContent = task.text;
          nameTd.replaceChild(nameSpan, input);
        }
      };
      
      input.addEventListener('blur', saveEdit);
      input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          saveEdit();
        } else if (e.key === 'Escape') {
          nameSpan.textContent = task.text;
          nameTd.replaceChild(nameSpan, input);
        }
      });
      
      nameTd.replaceChild(input, nameSpan);
      input.focus();
      input.select();
    });
    
    nameTd.appendChild(nameSpan);

    // Urgency cell
    const urgencyTd = document.createElement('td');
    const urgencyBadge = document.createElement('span');
    urgencyBadge.className = `urgency-badge urgency-${task.urgency || 'mid'}`;
    urgencyBadge.textContent = task.urgency || 'mid';
    urgencyTd.appendChild(urgencyBadge);

    // Deadline cell
    const deadlineTd = document.createElement('td');
    if (task.deadline) {
      deadlineTd.textContent = this.formatDeadline(task.deadline);
    } else {
      deadlineTd.textContent = '-';
      deadlineTd.style.color = 'var(--color-gray-500)';
    }

    // Actions cell
    const actionsTd = document.createElement('td');
    actionsTd.style.display = 'flex';
    actionsTd.style.gap = 'var(--spacing-2)';
    actionsTd.style.alignItems = 'center';
    
    const editBtn = document.createElement('button');
    editBtn.textContent = '✏️';
    editBtn.className = 'edit-task-btn';
    editBtn.title = 'Edit task';
    editBtn.style.background = 'none';
    editBtn.style.border = 'none';
    editBtn.style.cursor = 'pointer';
    editBtn.style.fontSize = '1rem';
    editBtn.style.padding = 'var(--spacing-1)';
    editBtn.addEventListener('click', () => {
      window.openEditTaskModal(task.id);
    });
    
    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = '×';
    deleteBtn.className = 'delete-btn';
    deleteBtn.title = 'Delete task';
    deleteBtn.addEventListener('click', () => {
      this.deleteTask(task.id);
    });
    
    actionsTd.appendChild(editBtn);
    actionsTd.appendChild(deleteBtn);

    row.appendChild(checkboxTd);
    row.appendChild(nameTd);
    row.appendChild(urgencyTd);
    row.appendChild(deadlineTd);
    row.appendChild(actionsTd);

    return row;
  }

  formatDeadline(dateString) {
    const date = new Date(dateString);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[date.getMonth()]} ${String(date.getDate()).padStart(2, '0')}`;
  }

  toggleAllTasks(checked) {
    const tasks = this.getTasks();
    tasks.forEach(task => {
      task.completed = checked;
    });
    this.stateManager.set('tasks', tasks);
  }

  createSortControls() {
    const controls = document.createElement('div');
    controls.className = 'sort-controls';

    const sortByDate = document.createElement('button');
    sortByDate.textContent = 'Sort by Date';
    sortByDate.className = 'sort-btn active';
    sortByDate.onclick = () => this.sortTasks('date');

    const sortByUrgency = document.createElement('button');
    sortByUrgency.textContent = 'Sort by Urgency';
    sortByUrgency.className = 'sort-btn';
    sortByUrgency.onclick = () => this.sortTasks('urgency');

    controls.appendChild(sortByDate);
    controls.appendChild(sortByUrgency);

    return controls;
  }

  sortTasks(sortBy) {
    this.currentSort = sortBy;
    
    // Update button states
    const buttons = this.container.querySelectorAll('.sort-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    
    if (sortBy === 'date') {
      buttons[0].classList.add('active');
    } else {
      buttons[1].classList.add('active');
    }
    
    this.render();
  }

  getSortedTasks(tasks) {
    const sorted = [...tasks];
    
    if (this.currentSort === 'urgency') {
      const urgencyOrder = { high: 0, mid: 1, low: 2 };
      sorted.sort((a, b) => {
        const urgencyA = urgencyOrder[a.urgency || 'mid'];
        const urgencyB = urgencyOrder[b.urgency || 'mid'];
        return urgencyA - urgencyB;
      });
    } else {
      // Sort by date (creation order)
      sorted.sort((a, b) => a.createdAt - b.createdAt);
    }
    
    return sorted;
  }

  addTask(text, urgency = 'mid', deadline = '') {
    const validation = validateTaskText(text);
    
    if (!validation.valid) {
      console.warn('Invalid task text:', validation.error);
      return { success: false, error: validation.error };
    }

    // Check for duplicate tasks
    const tasks = this.getTasks();
    const isDuplicate = tasks.some(task => 
      task.text.toLowerCase() === validation.value.toLowerCase()
    );

    if (isDuplicate) {
      console.warn('Duplicate task detected');
      return { success: false, error: 'This task already exists', duplicate: true };
    }

    const newTask = {
      id: generateId(),
      text: validation.value,
      completed: false,
      urgency: urgency,
      deadline: deadline,
      createdAt: Date.now()
    };

    tasks.push(newTask);
    this.stateManager.set('tasks', tasks);

    return { success: true };
  }

  toggleTask(taskId) {
    const tasks = this.getTasks();
    const task = tasks.find(t => t.id === taskId);

    if (!task) {
      console.warn(`Task with ID "${taskId}" not found`);
      return;
    }

    task.completed = !task.completed;
    this.stateManager.set('tasks', tasks);
  }

  updateTaskText(taskId, newText) {
    const tasks = this.getTasks();
    const task = tasks.find(t => t.id === taskId);

    if (!task) {
      console.warn(`Task with ID "${taskId}" not found`);
      return;
    }

    task.text = newText;
    this.stateManager.set('tasks', tasks);
  }

  updateTask(taskId, updates) {
    const tasks = this.getTasks();
    const task = tasks.find(t => t.id === taskId);

    if (!task) {
      console.warn(`Task with ID "${taskId}" not found`);
      return { success: false, error: 'Task not found' };
    }

    // Validate text if provided
    if (updates.text !== undefined) {
      const validation = validateTaskText(updates.text);
      if (!validation.valid) {
        return { success: false, error: validation.error };
      }
      task.text = validation.value;
    }

    // Update urgency if provided
    if (updates.urgency !== undefined) {
      task.urgency = updates.urgency;
    }

    // Update deadline if provided
    if (updates.deadline !== undefined) {
      task.deadline = updates.deadline;
    }

    this.stateManager.set('tasks', tasks);
    return { success: true };
  }

  getTask(taskId) {
    const tasks = this.getTasks();
    return tasks.find(t => t.id === taskId);
  }

  deleteTask(taskId) {
    const tasks = this.getTasks();
    const filteredTasks = tasks.filter(t => t.id !== taskId);

    if (filteredTasks.length === tasks.length) {
      console.warn(`Task with ID "${taskId}" not found`);
      return;
    }

    this.stateManager.set('tasks', filteredTasks);
  }

  getTasks() {
    const tasks = this.stateManager.get('tasks');
    return Array.isArray(tasks) ? tasks : [];
  }

  destroy() {
    if (this.unsubscribe) {
      this.unsubscribe();
    }
  }
}

// ============================================================================
// QUICK LINKS COMPONENT
// ============================================================================

/**
 * QuickLinksComponent - Quick link management with button display
 */
class QuickLinksComponent {
  constructor(stateManager, containerId) {
    this.stateManager = stateManager;
    this.containerId = containerId;
    this.container = null;

    this.unsubscribe = this.stateManager.subscribe('links', () => {
      this.render();
    });
  }

  render() {
    this.container = document.getElementById(this.containerId);
    if (!this.container) {
      console.error(`Container element with ID "${this.containerId}" not found`);
      return;
    }

    const links = this.getLinks();
    this.container.innerHTML = '';

    // Add button in header (will be positioned by CSS)
    const addBtn = document.createElement('button');
    addBtn.className = 'add-link-btn-header';
    addBtn.textContent = '+';
    addBtn.title = 'Add Link';
    addBtn.onclick = () => window.openLinkModal();
    
    // Insert button before content
    const quickSection = document.getElementById('quick-section');
    if (quickSection) {
      // Remove existing button if any
      const existingBtn = quickSection.querySelector('.add-link-btn-header');
      if (existingBtn) {
        existingBtn.remove();
      }
      // Add new button to section header
      quickSection.insertBefore(addBtn, quickSection.querySelector('h2').nextSibling);
    }

    if (links.length === 0) {
      const placeholder = document.createElement('div');
      placeholder.className = 'no-data-placeholder';
      placeholder.innerHTML = '<p>No data, click + to add data</p>';
      this.container.appendChild(placeholder);
    } else {
      const linkGrid = this.createLinkGrid(links);
      this.container.appendChild(linkGrid);
    }
  }

  createLinkGrid(links) {
    const grid = document.createElement('div');
    grid.className = 'quick-links-grid';

    links.forEach(link => {
      const linkBtn = this.createLinkButton(link);
      grid.appendChild(linkBtn);
    });

    return grid;
  }

  createLinkButton(link) {
    const container = document.createElement('div');
    container.style.position = 'relative';

    const btn = document.createElement('a');
    btn.href = link.url;
    btn.target = '_blank';
    btn.rel = 'noopener noreferrer';
    btn.className = 'quick-link-btn';
    btn.dataset.linkId = link.id;

    const textSpan = document.createElement('span');
    textSpan.className = 'quick-link-text';
    textSpan.textContent = link.title;

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'quick-link-delete';
    deleteBtn.textContent = '×';
    deleteBtn.title = 'Delete link';
    deleteBtn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.deleteLink(link.id);
    };

    btn.appendChild(textSpan);
    btn.appendChild(deleteBtn);
    container.appendChild(btn);

    return container;
  }

  addLink(title, url) {
    // Validate title
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      return { success: false, error: 'Title cannot be empty' };
    }

    // Validate URL
    const trimmedUrl = url.trim();
    if (!trimmedUrl) {
      return { success: false, error: 'URL cannot be empty' };
    }

    // Basic URL validation
    try {
      new URL(trimmedUrl);
    } catch (e) {
      return { success: false, error: 'Invalid URL format' };
    }

    const newLink = {
      id: generateId(),
      title: trimmedTitle,
      url: trimmedUrl,
      createdAt: Date.now()
    };

    const links = this.getLinks();
    links.push(newLink);

    this.stateManager.set('links', links);

    return { success: true };
  }

  deleteLink(linkId) {
    const links = this.getLinks();
    const filteredLinks = links.filter(l => l.id !== linkId);

    if (filteredLinks.length === links.length) {
      console.warn(`Link with ID "${linkId}" not found`);
      return;
    }

    this.stateManager.set('links', filteredLinks);
  }

  getLinks() {
    const links = this.stateManager.get('links');
    return Array.isArray(links) ? links : [];
  }

  destroy() {
    if (this.unsubscribe) {
      this.unsubscribe();
    }
  }
}


// ============================================================================
// APPLICATION INITIALIZATION
// ============================================================================

/**
 * Application Initialization Script
 * Handles UI setup, event listeners, and component initialization
 */

// Initialize the application when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    
    // Check browser compatibility
    const warning = getBrowserWarning();
    if (warning) {
        const warningEl = document.getElementById('compatibility-warning');
        const messageEl = document.getElementById('compatibility-message');
        if (warningEl && messageEl) {
            messageEl.textContent = warning;
            warningEl.style.display = 'block';
        }
    }

    // Initialize State Manager
    const stateManager = new StateManager();

    // Check Local Storage availability
    if (!stateManager.isStorageAvailable()) {
        const storageWarning = document.getElementById('storage-warning');
        if (storageWarning) {
            storageWarning.style.display = 'block';
        }
    }

    // Initialize Components
    const greeting = new GreetingComponent(stateManager, 'greeting-content');
    const timer = new FocusTimerComponent(stateManager, 'timer-content');
    const todo = new TodoListComponent(stateManager, 'todo-content');
    const quickLinks = new QuickLinksComponent(stateManager, 'quick-content');

    // Make todo component globally accessible for edit modal
    window.todoComponent = todo;

    // Render all components
    greeting.render();
    timer.render();
    todo.render();
    quickLinks.render();

    // Setup Clock and Date
    updateClockAndDate(stateManager);
    setInterval(() => updateClockAndDate(stateManager), 1000);

    // Setup Customization Controls
    setupCustomization(stateManager);

    // Setup Component Visibility Toggles
    setupVisibilityToggles(stateManager);

    // Setup Modal
    setupModal();

    // Setup Theme Toggle
    setupThemeToggle(stateManager);

    // Setup Timer Modal
    setupTimerModal(stateManager, timer);

    // Setup Link Modal
    setupLinkModal(stateManager, quickLinks);

    // Setup Task Modal
    setupTaskModal(stateManager, todo);

    // Setup Edit Task Modal
    setupEditTaskModal(stateManager, todo);

    // Setup Export Tasks Button
    setupExportTasks(stateManager);
});


// Clock and Date Update
function updateClockAndDate(stateManager) {
    const now = new Date();
    
    // Update time with GMT offset
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    
    // Get GMT offset
    const offset = -now.getTimezoneOffset();
    const offsetHours = Math.floor(Math.abs(offset) / 60);
    const offsetMinutes = Math.abs(offset) % 60;
    const offsetSign = offset >= 0 ? '+' : '-';
    const gmtString = `GMT${offsetSign}${String(offsetHours).padStart(2, '0')}:${String(offsetMinutes).padStart(2, '0')}`;
    
    const timeEl = document.getElementById('current-time');
    if (timeEl) {
        timeEl.textContent = `${hours}:${minutes}:${seconds}`;
    }
    
    const gmtEl = document.getElementById('current-gmt');
    if (gmtEl) {
        gmtEl.textContent = gmtString;
    }
    
    // Update date
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const dayName = days[now.getDay()];
    const monthName = months[now.getMonth()];
    const day = now.getDate();
    const year = now.getFullYear();
    
    const dateEl = document.getElementById('current-date');
    if (dateEl) {
        dateEl.textContent = `${dayName}, ${monthName} ${day}, ${year}`;
    }
    
    // Update greeting heading
    const greetingHeading = document.getElementById('greeting-heading');
    if (greetingHeading) {
        const hour = now.getHours();
        let greetingText = '';
        
        if (hour >= 5 && hour < 12) {
            greetingText = 'Good morning';
        } else if (hour >= 12 && hour < 17) {
            greetingText = 'Good afternoon';
        } else if (hour >= 17 && hour < 21) {
            greetingText = 'Good evening';
        } else {
            greetingText = 'Good night';
        }
        
        greetingHeading.textContent = greetingText;
    }
}


// Modal Setup
function setupModal() {
    const customizeBtn = document.getElementById('customize-btn');
    const modal = document.getElementById('customization-modal');
    const closeBtn = document.getElementById('modal-close-btn');
    const cancelBtn = document.getElementById('modal-cancel-btn');
    const saveBtn = document.getElementById('modal-save-btn');

    customizeBtn.addEventListener('click', () => {
        modal.classList.remove('hidden');
    });

    const closeModal = () => {
        modal.classList.add('hidden');
    };

    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    saveBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
            closeModal();
        }
    });
}


// Timer Modal Setup
function setupTimerModal(stateManager, timer) {
    const modal = document.getElementById('timer-setup-modal');
    const closeBtn = document.getElementById('timer-modal-close-btn');
    const cancelBtn = document.getElementById('timer-cancel-btn');
    const saveBtn = document.getElementById('timer-save-btn');
    const input = document.getElementById('timer-minutes-input');

    const closeModal = () => {
        modal.classList.add('hidden');
    };

    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);

    saveBtn.addEventListener('click', () => {
        const minutes = parseInt(input.value, 10);
        if (minutes >= 1 && minutes <= 120) {
            timer.setDuration(minutes);
            timer.render();
            closeModal();
        } else {
            alert('Please enter a duration between 1 and 120 minutes');
        }
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    window.openTimerModal = () => {
        modal.classList.remove('hidden');
        input.focus();
    };
}


// Link Modal Setup
function setupLinkModal(stateManager, quickLinks) {
    const modal = document.getElementById('add-link-modal');
    const closeBtn = document.getElementById('link-modal-close-btn');
    const cancelBtn = document.getElementById('link-cancel-btn');
    const saveBtn = document.getElementById('link-save-btn');
    const titleInput = document.getElementById('link-title-input');
    const urlInput = document.getElementById('link-url-input');
    const errorMsg = document.getElementById('link-error-message');

    const closeModal = () => {
        modal.classList.add('hidden');
        titleInput.value = '';
        urlInput.value = '';
        errorMsg.style.display = 'none';
    };

    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);

    saveBtn.addEventListener('click', () => {
        const result = quickLinks.addLink(titleInput.value, urlInput.value);
        if (result.success) {
            closeModal();
        } else {
            errorMsg.textContent = `⚠️ ${result.error}`;
            errorMsg.style.display = 'block';
        }
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    window.openLinkModal = () => {
        modal.classList.remove('hidden');
        titleInput.focus();
    };
}


// Theme Toggle Setup
function setupThemeToggle(stateManager) {
    const themeToggle = document.getElementById('theme-toggle');
    
    const customization = stateManager.get('customization');
    if (customization && customization.darkMode) {
        document.body.classList.add('dark-mode');
        themeToggle.checked = true;
    }

    themeToggle.addEventListener('change', function() {
        if (this.checked) {
            document.body.classList.add('dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
        }

        const custom = stateManager.get('customization');
        stateManager.set('customization', {
            ...custom,
            darkMode: this.checked
        });
    });
}


// Customization Setup
function setupCustomization(stateManager) {
    const bgColorInput = document.getElementById('bg-color');
    const textColorInput = document.getElementById('text-color');
    const fontFamilySelect = document.getElementById('font-family');
    const fontSizeSelect = document.getElementById('font-size');
    
    // Card background color inputs
    const greetingCardBgInput = document.getElementById('greeting-card-bg');
    const timerCardBgInput = document.getElementById('timer-card-bg');
    const todoCardBgInput = document.getElementById('todo-card-bg');
    const quickCardBgInput = document.getElementById('quick-card-bg');
    const clockCardBgInput = document.getElementById('clock-card-bg');

    const customization = stateManager.get('customization');
    if (customization) {
        if (customization.backgroundColor) {
            bgColorInput.value = customization.backgroundColor;
            document.body.style.backgroundColor = customization.backgroundColor;
        }
        if (customization.textColor) {
            textColorInput.value = customization.textColor;
            document.body.style.color = customization.textColor;
        }
        if (customization.fontFamily) {
            fontFamilySelect.value = customization.fontFamily;
            document.body.style.fontFamily = customization.fontFamily;
        }
        if (customization.fontSize) {
            fontSizeSelect.value = customization.fontSize;
            document.body.style.fontSize = customization.fontSize;
        }
        
        // Load card background colors
        if (customization.cardBackgrounds) {
            const cardBgs = customization.cardBackgrounds;
            if (cardBgs.greeting) {
                greetingCardBgInput.value = cardBgs.greeting;
                const greetingSection = document.getElementById('greeting-section');
                if (greetingSection) greetingSection.style.backgroundColor = cardBgs.greeting;
            }
            if (cardBgs.timer) {
                timerCardBgInput.value = cardBgs.timer;
                const timerSection = document.getElementById('timer-section');
                if (timerSection) timerSection.style.backgroundColor = cardBgs.timer;
            }
            if (cardBgs.todo) {
                todoCardBgInput.value = cardBgs.todo;
                const todoSection = document.getElementById('todo-section');
                if (todoSection) todoSection.style.backgroundColor = cardBgs.todo;
            }
            if (cardBgs.quick) {
                quickCardBgInput.value = cardBgs.quick;
                const quickSection = document.getElementById('quick-section');
                if (quickSection) quickSection.style.backgroundColor = cardBgs.quick;
            }
            if (cardBgs.clock) {
                clockCardBgInput.value = cardBgs.clock;
                const clockHeader = document.querySelector('.header-clock');
                if (clockHeader) clockHeader.style.backgroundColor = cardBgs.clock;
            }
        }
    }

    bgColorInput.addEventListener('change', function() {
        document.body.style.backgroundColor = this.value;
        const custom = stateManager.get('customization');
        stateManager.set('customization', {
            ...custom,
            backgroundColor: this.value
        });
    });

    textColorInput.addEventListener('change', function() {
        document.body.style.color = this.value;
        const custom = stateManager.get('customization');
        stateManager.set('customization', {
            ...custom,
            textColor: this.value
        });
    });

    fontFamilySelect.addEventListener('change', function() {
        document.body.style.fontFamily = this.value;
        const custom = stateManager.get('customization');
        stateManager.set('customization', {
            ...custom,
            fontFamily: this.value
        });
    });

    fontSizeSelect.addEventListener('change', function() {
        document.body.style.fontSize = this.value;
        const custom = stateManager.get('customization');
        stateManager.set('customization', {
            ...custom,
            fontSize: this.value
        });
    });
    
    // Card background color event listeners
    greetingCardBgInput.addEventListener('change', function() {
        const greetingSection = document.getElementById('greeting-section');
        if (greetingSection) greetingSection.style.backgroundColor = this.value;
        const custom = stateManager.get('customization');
        stateManager.set('customization', {
            ...custom,
            cardBackgrounds: {
                ...(custom.cardBackgrounds || {}),
                greeting: this.value
            }
        });
    });
    
    timerCardBgInput.addEventListener('change', function() {
        const timerSection = document.getElementById('timer-section');
        if (timerSection) timerSection.style.backgroundColor = this.value;
        const custom = stateManager.get('customization');
        stateManager.set('customization', {
            ...custom,
            cardBackgrounds: {
                ...(custom.cardBackgrounds || {}),
                timer: this.value
            }
        });
    });
    
    todoCardBgInput.addEventListener('change', function() {
        const todoSection = document.getElementById('todo-section');
        if (todoSection) todoSection.style.backgroundColor = this.value;
        const custom = stateManager.get('customization');
        stateManager.set('customization', {
            ...custom,
            cardBackgrounds: {
                ...(custom.cardBackgrounds || {}),
                todo: this.value
            }
        });
    });
    
    quickCardBgInput.addEventListener('change', function() {
        const quickSection = document.getElementById('quick-section');
        if (quickSection) quickSection.style.backgroundColor = this.value;
        const custom = stateManager.get('customization');
        stateManager.set('customization', {
            ...custom,
            cardBackgrounds: {
                ...(custom.cardBackgrounds || {}),
                quick: this.value
            }
        });
    });
    
    clockCardBgInput.addEventListener('change', function() {
        const clockHeader = document.querySelector('.header-clock');
        if (clockHeader) clockHeader.style.backgroundColor = this.value;
        const custom = stateManager.get('customization');
        stateManager.set('customization', {
            ...custom,
            cardBackgrounds: {
                ...(custom.cardBackgrounds || {}),
                clock: this.value
            }
        });
    });
}


// Component Visibility Toggles
function setupVisibilityToggles(stateManager) {
    const toggles = {
        'toggle-greeting': 'greeting-section',
        'toggle-timer': 'timer-section',
        'toggle-todo': 'todo-section',
        'toggle-quick': 'quick-section'
    };

    const customization = stateManager.get('customization');
    if (customization && customization.componentVisibility) {
        const visibility = customization.componentVisibility;
        
        if (visibility.greeting === false) {
            document.getElementById('greeting-section').style.display = 'none';
            document.getElementById('toggle-greeting').checked = false;
        }
        if (visibility.timer === false) {
            document.getElementById('timer-section').style.display = 'none';
            document.getElementById('toggle-timer').checked = false;
        }
        if (visibility.todo === false) {
            document.getElementById('todo-section').style.display = 'none';
            document.getElementById('toggle-todo').checked = false;
        }
        if (visibility.quick === false) {
            document.getElementById('quick-section').style.display = 'none';
            document.getElementById('toggle-quick').checked = false;
        }
    }

    Object.keys(toggles).forEach(toggleId => {
        const toggle = document.getElementById(toggleId);
        const section = document.getElementById(toggles[toggleId]);
        
        toggle.addEventListener('change', function() {
            section.style.display = this.checked ? 'block' : 'none';
            
            const custom = stateManager.get('customization');
            const componentName = toggleId.replace('toggle-', '');
            stateManager.set('customization', {
                ...custom,
                componentVisibility: {
                    ...custom.componentVisibility,
                    [componentName]: this.checked
                }
            });
        });
    });
}


// Task Modal Setup
function setupTaskModal(stateManager, todo) {
    const modal = document.getElementById('add-task-modal');
    const closeBtn = document.getElementById('task-modal-close-btn');
    const cancelBtn = document.getElementById('task-cancel-btn');
    const saveBtn = document.getElementById('task-save-btn');
    const titleInput = document.getElementById('modal-task-name-input');
    const urgencySelect = document.getElementById('modal-task-urgency-select');
    const deadlineInput = document.getElementById('modal-task-deadline-input');
    const errorMsg = document.getElementById('task-error-message');

    const closeModal = () => {
        modal.classList.add('hidden');
        titleInput.value = '';
        urgencySelect.value = 'mid';
        deadlineInput.value = '';
        errorMsg.style.display = 'none';
    };

    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);

    saveBtn.addEventListener('click', () => {
        const result = todo.addTask(titleInput.value, urgencySelect.value, deadlineInput.value);
        if (result.success) {
            closeModal();
        } else {
            errorMsg.textContent = `⚠️ ${result.error}`;
            errorMsg.style.display = 'block';
        }
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    window.openTaskModal = () => {
        modal.classList.remove('hidden');
        titleInput.focus();
    };
}


// Edit Task Modal Setup
function setupEditTaskModal(stateManager, todo) {
    const modal = document.getElementById('edit-task-modal');
    const closeBtn = document.getElementById('edit-task-modal-close-btn');
    const cancelBtn = document.getElementById('edit-task-cancel-btn');
    const saveBtn = document.getElementById('edit-task-save-btn');
    const titleInput = document.getElementById('edit-task-name-input');
    const urgencySelect = document.getElementById('edit-task-urgency-select');
    const deadlineInput = document.getElementById('edit-task-deadline-input');
    const errorMsg = document.getElementById('edit-task-error-message');

    let currentTaskId = null;

    const closeModal = () => {
        modal.classList.add('hidden');
        titleInput.value = '';
        urgencySelect.value = 'mid';
        deadlineInput.value = '';
        errorMsg.style.display = 'none';
        currentTaskId = null;
    };

    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);

    saveBtn.addEventListener('click', () => {
        if (!currentTaskId) {
            errorMsg.textContent = '⚠️ No task selected';
            errorMsg.style.display = 'block';
            return;
        }

        const result = todo.updateTask(currentTaskId, {
            text: titleInput.value,
            urgency: urgencySelect.value,
            deadline: deadlineInput.value
        });

        if (result.success) {
            closeModal();
        } else {
            errorMsg.textContent = `⚠️ ${result.error}`;
            errorMsg.style.display = 'block';
        }
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    window.openEditTaskModal = (taskId) => {
        const task = todo.getTask(taskId);
        if (!task) {
            console.error('Task not found:', taskId);
            return;
        }

        currentTaskId = taskId;
        titleInput.value = task.text;
        urgencySelect.value = task.urgency || 'mid';
        deadlineInput.value = task.deadline || '';
        errorMsg.style.display = 'none';

        modal.classList.remove('hidden');
        titleInput.focus();
    };
}


// Export Tasks to CSV
function setupExportTasks(stateManager) {
    const exportBtn = document.getElementById('export-tasks-btn');
    
    if (!exportBtn) return;
    
    exportBtn.addEventListener('click', () => {
        const tasks = stateManager.get('tasks');
        
        if (!tasks || tasks.length === 0) {
            alert('No tasks to export');
            return;
        }
        
        let csvContent = 'Task Name,Urgency,Deadline,Completed,Created At\n';
        
        tasks.forEach(task => {
            const taskName = `"${(task.text || '').replace(/"/g, '""')}"`;
            const urgency = task.urgency || 'mid';
            const deadline = task.deadline || '';
            const completed = task.completed ? 'Yes' : 'No';
            const createdAt = task.createdAt ? new Date(task.createdAt).toLocaleString() : '';
            
            csvContent += `${taskName},${urgency},${deadline},${completed},${createdAt}\n`;
        });
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `tasks-export-${Date.now()}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    });
}
