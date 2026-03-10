# Design Document: To-Do List Life Dashboard

## Overview

The To-Do List Life Dashboard is a client-side single-page web application that provides an integrated productivity workspace. The application combines four core productivity components (greeting, focus timer, task list, and quick notes) with comprehensive customization capabilities, all persisted locally in the browser.

The design emphasizes simplicity and performance by avoiding framework dependencies and backend infrastructure. All functionality is implemented using vanilla JavaScript with Tailwind CSS for styling, ensuring fast load times and minimal complexity.

Key design principles:
- **Client-side only**: No server communication required; all data stored in browser Local Storage
- **Immediate feedback**: All user interactions provide visual feedback within 100ms
- **Persistent state**: All user data and preferences automatically saved and restored
- **Responsive design**: Adaptive layout for desktop, tablet, and mobile viewports
- **Customizable**: Users can personalize colors, fonts, and component visibility

## Architecture

The application follows a modular component-based architecture where each productivity feature is implemented as an independent module that manages its own state and DOM interactions.

### High-Level Architecture

```mermaid
graph TB
    subgraph Browser
        UI[User Interface Layer]
        subgraph Components
            GC[Greeting Component]
            FT[Focus Timer Component]
            TL[Todo List Component]
            QL[Quick List Component]
            CP[Customization Panel]
        end
        SM[State Manager]
        LS[Local Storage Adapter]
    end
    
    UI --> Components
    Components --> SM
    SM --> LS
    LS --> LocalStorage[(Browser Local Storage)]
```

### Component Interaction Flow

```mermaid
sequenceDiagram
    participant User
    participant Component
    participant StateManager
    participant LocalStorage
    
    User->>Component: Interaction (e.g., add task)
    Component->>StateManager: Update state
    StateManager->>LocalStorage: Persist data
    StateManager->>Component: Notify state change
    Component->>User: Update UI
```

### Module Structure

The application is organized into the following modules:

1. **App Module** (`app.js`): Application initialization and coordination
2. **State Manager** (`state.js`): Centralized state management and Local Storage synchronization
3. **Greeting Component** (`greeting.js`): Time-based greeting display and name management
4. **Focus Timer Component** (`timer.js`): Countdown timer with pause/resume/reset controls
5. **Todo List Component** (`todo.js`): Task creation, completion tracking, and deletion
6. **Quick List Component** (`quick.js`): Simple note capture and management
7. **Customization Panel** (`customization.js`): Visual settings and component visibility controls
8. **Storage Adapter** (`storage.js`): Local Storage API wrapper with error handling
9. **Utils** (`utils.js`): Shared utility functions (time formatting, validation, etc.)

## Components and Interfaces

### State Manager

The State Manager provides centralized state management and automatic persistence to Local Storage.

**Interface:**
```javascript
class StateManager {
  // Initialize state from Local Storage or defaults
  constructor()
  
  // Get current state for a specific key
  get(key: string): any
  
  // Update state and persist to Local Storage
  set(key: string, value: any): void
  
  // Subscribe to state changes for a specific key
  subscribe(key: string, callback: (value: any) => void): () => void
  
  // Export all state as JSON
  exportData(): string
  
  // Import state from JSON
  importData(jsonString: string): boolean
  
  // Check if Local Storage is available
  isStorageAvailable(): boolean
}
```

**State Schema:**
```javascript
{
  userName: string,
  tasks: Array<{id: string, text: string, completed: boolean, createdAt: number}>,
  notes: Array<{id: string, text: string, createdAt: number}>,
  timer: {duration: number, remaining: number, isRunning: boolean, isPaused: boolean},
  customization: {
    backgroundColor: string,
    textColor: string,
    fontFamily: string,
    fontSize: string,
    componentVisibility: {
      greeting: boolean,
      timer: boolean,
      todo: boolean,
      quick: boolean
    }
  }
}
```

### Greeting Component

Displays a time-appropriate greeting with the user's name.

**Interface:**
```javascript
class GreetingComponent {
  constructor(stateManager: StateManager, containerId: string)
  
  // Render the greeting based on current time and stored name
  render(): void
  
  // Update the user's name
  setName(name: string): void
  
  // Get time-appropriate greeting text
  private getGreetingText(): string
}
```

**Time-based Greeting Logic:**
- Morning (5:00 AM - 11:59 AM): "Good morning"
- Afternoon (12:00 PM - 4:59 PM): "Good afternoon"
- Evening (5:00 PM - 8:59 PM): "Good evening"
- Night (9:00 PM - 4:59 AM): "Good night"

### Focus Timer Component

Implements a countdown timer with pause, resume, and reset functionality.

**Interface:**
```javascript
class FocusTimerComponent {
  constructor(stateManager: StateManager, containerId: string)
  
  // Render the timer UI
  render(): void
  
  // Set timer duration (1-120 minutes)
  setDuration(minutes: number): void
  
  // Start the countdown
  start(): void
  
  // Pause the countdown
  pause(): void
  
  // Resume from paused state
  resume(): void
  
  // Reset to initial duration
  reset(): void
  
  // Handle timer completion
  private onComplete(): void
  
  // Update display every second
  private tick(): void
}
```

**Timer State Machine:**
```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Running: start()
    Running --> Paused: pause()
    Paused --> Running: resume()
    Running --> Complete: time reaches 0
    Paused --> Idle: reset()
    Running --> Idle: reset()
    Complete --> Idle: reset()
```

### Todo List Component

Manages task creation, completion tracking, and deletion.

**Interface:**
```javascript
class TodoListComponent {
  constructor(stateManager: StateManager, containerId: string)
  
  // Render the todo list UI
  render(): void
  
  // Add a new task
  addTask(text: string): void
  
  // Toggle task completion status
  toggleTask(taskId: string): void
  
  // Delete a task
  deleteTask(taskId: string): void
  
  // Get all tasks
  getTasks(): Array<Task>
}
```

### Quick List Component

Provides simple note capture and management.

**Interface:**
```javascript
class QuickListComponent {
  constructor(stateManager: StateManager, containerId: string)
  
  // Render the quick list UI
  render(): void
  
  // Add a new note
  addNote(text: string): void
  
  // Delete a note
  deleteNote(noteId: string): void
  
  // Get all notes
  getNotes(): Array<Note>
}
```

### Customization Panel

Manages visual customization and component visibility.

**Interface:**
```javascript
class CustomizationPanel {
  constructor(stateManager: StateManager, containerId: string)
  
  // Render the customization UI
  render(): void
  
  // Update background color
  setBackgroundColor(color: string): void
  
  // Update text color
  setTextColor(color: string): void
  
  // Update font family
  setFontFamily(font: string): void
  
  // Update font size
  setFontSize(size: string): void
  
  // Toggle component visibility
  toggleComponentVisibility(componentName: string): void
  
  // Apply customization to DOM
  private applyCustomization(): void
}
```

### Storage Adapter

Wraps the Local Storage API with error handling and validation.

**Interface:**
```javascript
class StorageAdapter {
  // Check if Local Storage is available
  static isAvailable(): boolean
  
  // Save data to Local Storage
  static save(key: string, value: any): boolean
  
  // Load data from Local Storage
  static load(key: string): any | null
  
  // Remove data from Local Storage
  static remove(key: string): boolean
  
  // Clear all data
  static clear(): boolean
}
```

## Data Models

### Task Model

```javascript
interface Task {
  id: string;           // Unique identifier (UUID or timestamp-based)
  text: string;         // Task description (1-500 characters)
  completed: boolean;   // Completion status
  createdAt: number;    // Unix timestamp (milliseconds)
}
```

**Validation Rules:**
- `text`: Required, non-empty after trimming, max 500 characters
- `completed`: Boolean, defaults to false
- `id`: Must be unique within the task list
- `createdAt`: Must be a valid timestamp

### Note Model

```javascript
interface Note {
  id: string;           // Unique identifier (UUID or timestamp-based)
  text: string;         // Note content (1-1000 characters)
  createdAt: number;    // Unix timestamp (milliseconds)
}
```

**Validation Rules:**
- `text`: Required, non-empty after trimming, max 1000 characters
- `id`: Must be unique within the note list
- `createdAt`: Must be a valid timestamp

### Timer State Model

```javascript
interface TimerState {
  duration: number;     // Initial duration in seconds (60-7200)
  remaining: number;    // Remaining time in seconds (0-7200)
  isRunning: boolean;   // Whether timer is actively counting down
  isPaused: boolean;    // Whether timer is paused
}
```

**Validation Rules:**
- `duration`: Integer between 60 and 7200 (1-120 minutes)
- `remaining`: Integer between 0 and `duration`
- `isRunning` and `isPaused` cannot both be true
- When `remaining` reaches 0, `isRunning` must be false

### Customization Settings Model

```javascript
interface CustomizationSettings {
  backgroundColor: string;  // CSS color value
  textColor: string;        // CSS color value
  fontFamily: string;       // CSS font-family value
  fontSize: string;         // CSS font-size value (e.g., "16px")
  componentVisibility: {
    greeting: boolean;
    timer: boolean;
    todo: boolean;
    quick: boolean;
  };
}
```

**Validation Rules:**
- Color values: Valid CSS color (hex, rgb, rgba, named colors)
- Font family: Valid CSS font-family string
- Font size: Valid CSS size with unit (px, em, rem)
- All visibility flags: Boolean values

### Application State Model

```javascript
interface ApplicationState {
  userName: string;                           // User's name (0-50 characters)
  tasks: Task[];                              // Array of tasks
  notes: Note[];                              // Array of notes
  timer: TimerState;                          // Timer state
  customization: CustomizationSettings;       // Visual customization
}
```

**Default State:**
```javascript
{
  userName: "",
  tasks: [],
  notes: [],
  timer: {
    duration: 1500,      // 25 minutes (Pomodoro default)
    remaining: 1500,
    isRunning: false,
    isPaused: false
  },
  customization: {
    backgroundColor: "#ffffff",
    textColor: "#000000",
    fontFamily: "system-ui, -apple-system, sans-serif",
    fontSize: "16px",
    componentVisibility: {
      greeting: true,
      timer: true,
      todo: true,
      quick: true
    }
  }
}
```

### Local Storage Schema

Data is stored in Local Storage under a single key: `todoLifeDashboard`

**Storage Format:**
```javascript
{
  version: "1.0",                    // Schema version for future migrations
  lastModified: number,              // Unix timestamp of last update
  data: ApplicationState             // The complete application state
}
```

This versioning approach allows for future schema migrations if the data structure needs to change.


## Correctness Properties

A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.

### Property 1: Time-Appropriate Greeting

For any time of day (represented as hours 0-23), the greeting function should return the correct greeting text based on the time period: "Good morning" for 5-11, "Good afternoon" for 12-16, "Good evening" for 17-20, and "Good night" for 21-4.

**Validates: Requirements 1.1, 1.4**

### Property 2: State Persistence Round-Trip

For any valid application state (including user name, tasks, notes, timer state, customization settings, and component visibility), serializing the state to Local Storage and then deserializing it should produce an equivalent state object.

**Validates: Requirements 1.2, 1.3, 2.6, 2.7, 3.7, 3.8, 4.5, 4.6, 5.6, 5.7, 6.4, 6.5, 7.2**

### Property 3: Timer Duration Validation

For any integer value, the timer should accept it as a valid duration if and only if it falls within the range of 1 to 120 minutes (60 to 7200 seconds).

**Validates: Requirements 2.1**

### Property 4: Timer Countdown Behavior

For any valid timer duration, starting the timer should result in the remaining time decreasing by approximately 1 second per second until it reaches zero.

**Validates: Requirements 2.2**

### Property 5: Timer Pause-Resume Preservation

For any timer state with remaining time greater than zero, pausing the timer and then immediately resuming it should preserve the remaining time (within a small tolerance for timing precision).

**Validates: Requirements 2.4**

### Property 6: Timer Reset Invariant

For any timer state, calling reset should restore the remaining time to equal the initial duration and set isRunning and isPaused to false.

**Validates: Requirements 2.5**

### Property 7: Task Addition Increases List Length

For any task list and any valid task text (non-empty, trimmed, max 500 characters), adding the task should increase the list length by exactly one.

**Validates: Requirements 3.1**

### Property 8: Note Addition Increases List Length

For any note list and any valid note text (non-empty, trimmed, max 1000 characters), adding the note should increase the list length by exactly one.

**Validates: Requirements 4.1**

### Property 9: List Creation Order Preservation

For any sequence of items (tasks or notes) added to a list, the display order should match the creation order based on the createdAt timestamps.

**Validates: Requirements 3.2, 4.2**

### Property 10: Task Toggle Idempotence

For any task, toggling its completion status twice should return it to its original completion state.

**Validates: Requirements 3.3**

### Property 11: Completed Task Visual Indicator

For any task marked as completed, the rendered HTML should contain a visual indicator (such as a specific CSS class or style attribute) that distinguishes it from incomplete tasks.

**Validates: Requirements 3.4**

### Property 12: Task Deletion Removes Item

For any task list containing a specific task, deleting that task should result in a list that no longer contains the task and has a length reduced by one.

**Validates: Requirements 3.6**

### Property 13: Note Deletion Removes Item

For any note list containing a specific note, deleting that note should result in a list that no longer contains the note and has a length reduced by one.

**Validates: Requirements 4.4**

### Property 14: Customization Setting Updates State

For any valid customization setting (background color, text color, font family, or font size) and any valid value for that setting, updating the setting should result in the state reflecting the new value.

**Validates: Requirements 5.1, 5.2, 5.3, 5.4**

### Property 15: Customization Immediate Application

For any customization change, the corresponding DOM elements should reflect the new styling immediately after the state update (without requiring a page refresh).

**Validates: Requirements 5.5**

### Property 16: Component Visibility Toggle

For any dashboard component, toggling its visibility off should hide it from the DOM (or apply display:none), and toggling it on should make it visible again.

**Validates: Requirements 6.2, 6.3**

### Property 17: Export-Import Round-Trip

For any valid application state, exporting the data to JSON and then importing that JSON should restore the application to an equivalent state.

**Validates: Requirements 7.4, 7.5**

### Property 18: List UI Structure Completeness

For any list of items (tasks or notes), the rendered HTML should contain exactly one delete control for each item in the list.

**Validates: Requirements 3.5, 4.3**

### Property 19: Component Toggle Controls Existence

For each dashboard component (greeting, timer, todo, quick), the customization panel should render exactly one toggle control.

**Validates: Requirements 6.1**

## Error Handling

The application must handle various error conditions gracefully to ensure a robust user experience.

### Local Storage Unavailability

**Scenario**: Local Storage API is unavailable (disabled, quota exceeded, or unsupported browser)

**Detection**: 
- Check `StorageAdapter.isAvailable()` on application initialization
- Wrap all Local Storage operations in try-catch blocks

**Handling**:
- Display a prominent warning banner: "Local Storage is unavailable. Your data will not be saved."
- Allow the application to function in memory-only mode
- Disable export/import features if storage is unavailable
- Log errors to console for debugging

**Implementation**:
```javascript
if (!StorageAdapter.isAvailable()) {
  displayWarning("Local Storage is unavailable. Your data will not be saved.");
  // Continue with in-memory state only
}
```

### Invalid Data in Local Storage

**Scenario**: Corrupted or invalid data is found in Local Storage

**Detection**:
- Validate data structure on load
- Check for required fields and correct types
- Verify data integrity (e.g., valid timestamps, non-negative numbers)

**Handling**:
- Log the error with details
- Fall back to default state
- Optionally prompt user to restore from backup or start fresh
- Clear corrupted data from Local Storage

**Implementation**:
```javascript
try {
  const state = StorageAdapter.load('todoLifeDashboard');
  if (!validateState(state)) {
    throw new Error('Invalid state structure');
  }
  return state;
} catch (error) {
  console.error('Failed to load state:', error);
  return getDefaultState();
}
```

### Timer Completion Notification Failure

**Scenario**: Audio alert fails to play or notification API is unavailable

**Detection**:
- Catch errors from Audio API
- Check Notification API availability

**Handling**:
- Fall back to visual-only notification
- Display a prominent modal or banner
- Log the error for debugging

**Implementation**:
```javascript
try {
  const audio = new Audio('alert.mp3');
  await audio.play();
} catch (error) {
  console.warn('Audio alert failed:', error);
  // Show visual-only alert
  showVisualAlert('Timer Complete!');
}
```

### Invalid User Input

**Scenario**: User enters invalid data (empty strings, exceeds length limits, invalid characters)

**Detection**:
- Validate input before processing
- Check length constraints
- Trim whitespace

**Handling**:
- Prevent submission of invalid data
- Display inline validation messages
- Provide clear feedback about requirements
- Do not modify application state

**Implementation**:
```javascript
function validateTaskText(text) {
  const trimmed = text.trim();
  if (trimmed.length === 0) {
    return { valid: false, error: 'Task cannot be empty' };
  }
  if (trimmed.length > 500) {
    return { valid: false, error: 'Task must be 500 characters or less' };
  }
  return { valid: true, value: trimmed };
}
```

### Import Data Validation Failure

**Scenario**: User attempts to import invalid or corrupted JSON file

**Detection**:
- Parse JSON and catch syntax errors
- Validate structure matches expected schema
- Check data types and constraints

**Handling**:
- Display error message: "Invalid import file. Please check the file format."
- Do not modify current state
- Log specific validation errors
- Optionally show which fields are invalid

**Implementation**:
```javascript
function importData(jsonString) {
  try {
    const data = JSON.parse(jsonString);
    if (!validateImportData(data)) {
      throw new Error('Invalid data structure');
    }
    stateManager.importData(data);
    showSuccess('Data imported successfully');
  } catch (error) {
    console.error('Import failed:', error);
    showError('Invalid import file. Please check the file format.');
  }
}
```

### Browser Compatibility Issues

**Scenario**: User accesses the application in an unsupported or outdated browser

**Detection**:
- Check for required API availability (Local Storage, ES6 features)
- Detect browser version using user agent or feature detection

**Handling**:
- Display compatibility warning banner
- List required browser versions
- Suggest upgrading or using a supported browser
- Allow user to dismiss warning and attempt to use anyway

**Implementation**:
```javascript
function checkBrowserCompatibility() {
  const isCompatible = 
    typeof localStorage !== 'undefined' &&
    typeof Promise !== 'undefined' &&
    typeof Array.prototype.find !== 'undefined';
  
  if (!isCompatible) {
    displayWarning(
      'Your browser may not be fully supported. ' +
      'Please use Chrome 90+, Firefox 88+, Safari 14+, or Edge 90+.'
    );
  }
}
```

### Timer State Inconsistency

**Scenario**: Timer state becomes inconsistent (e.g., isRunning and isPaused both true)

**Detection**:
- Validate timer state on load and after state changes
- Check for logical inconsistencies

**Handling**:
- Reset timer to safe default state
- Log the inconsistency
- Notify user that timer was reset

**Implementation**:
```javascript
function validateTimerState(timer) {
  if (timer.isRunning && timer.isPaused) {
    console.error('Invalid timer state: both running and paused');
    return getDefaultTimerState();
  }
  if (timer.remaining < 0 || timer.remaining > timer.duration) {
    console.error('Invalid timer remaining time');
    return getDefaultTimerState();
  }
  return timer;
}
```

## Testing Strategy

The testing strategy employs a dual approach combining unit tests for specific scenarios and property-based tests for comprehensive validation of universal properties.

### Testing Framework Selection

**Unit Testing**: Jest (or Vitest for faster execution)
- Widely adopted, excellent documentation
- Built-in mocking and DOM testing capabilities (jsdom)
- Snapshot testing for UI components
- Code coverage reporting

**Property-Based Testing**: fast-check
- Mature JavaScript property-based testing library
- Integrates seamlessly with Jest/Vitest
- Provides generators for common data types
- Configurable iteration counts and shrinking

### Unit Testing Approach

Unit tests focus on specific examples, edge cases, and integration points between components. They verify concrete behaviors and error conditions.

**Key Unit Test Categories**:

1. **Component Initialization**
   - Verify components render with default state
   - Check that DOM elements are created correctly
   - Ensure event listeners are attached

2. **Edge Cases**
   - Empty input handling (empty task text, empty note text)
   - Boundary values (1 minute timer, 120 minute timer)
   - Local Storage unavailable scenario
   - Corrupted data in Local Storage
   - Invalid import file format

3. **Integration Points**
   - State Manager correctly notifies components of changes
   - Storage Adapter properly serializes/deserializes data
   - Customization Panel applies changes to DOM

4. **Error Conditions**
   - Invalid user input validation
   - Timer state inconsistencies
   - Browser compatibility detection

5. **Specific Examples**
   - Timer completion notification (when remaining time reaches 0)
   - Responsive layout at 768px breakpoint
   - Specific greeting for specific times (e.g., 10 AM → "Good morning")

**Example Unit Test**:
```javascript
describe('TodoListComponent', () => {
  test('should reject empty task text', () => {
    const component = new TodoListComponent(stateManager, 'container');
    const result = component.addTask('   ');
    expect(result.valid).toBe(false);
    expect(result.error).toContain('empty');
  });
  
  test('should handle Local Storage unavailable', () => {
    jest.spyOn(StorageAdapter, 'isAvailable').mockReturnValue(false);
    const component = new TodoListComponent(stateManager, 'container');
    component.addTask('Test task');
    // Verify warning is displayed
    expect(document.querySelector('.warning')).toBeTruthy();
  });
});
```

### Property-Based Testing Approach

Property-based tests verify universal properties across many randomly generated inputs. Each test runs a minimum of 100 iterations to ensure comprehensive coverage.

**Configuration**:
```javascript
import fc from 'fast-check';

// Configure for minimum 100 iterations
const testConfig = { numRuns: 100 };
```

**Property Test Structure**:
Each property test must:
1. Reference the design document property number in a comment
2. Use appropriate generators for input data
3. Verify the property holds for all generated inputs
4. Include the feature name and property text in the test description

**Custom Generators**:
```javascript
// Generator for valid task text (1-500 characters)
const taskTextArb = fc.string({ minLength: 1, maxLength: 500 })
  .filter(s => s.trim().length > 0);

// Generator for valid note text (1-1000 characters)
const noteTextArb = fc.string({ minLength: 1, maxLength: 1000 })
  .filter(s => s.trim().length > 0);

// Generator for timer duration (1-120 minutes in seconds)
const timerDurationArb = fc.integer({ min: 60, max: 7200 });

// Generator for time of day (0-23 hours)
const hourArb = fc.integer({ min: 0, max: 23 });

// Generator for valid CSS color
const colorArb = fc.oneof(
  fc.hexaString({ minLength: 6, maxLength: 6 }).map(h => `#${h}`),
  fc.tuple(fc.integer(0, 255), fc.integer(0, 255), fc.integer(0, 255))
    .map(([r, g, b]) => `rgb(${r}, ${g}, ${b})`)
);

// Generator for complete application state
const appStateArb = fc.record({
  userName: fc.string({ maxLength: 50 }),
  tasks: fc.array(taskArb, { maxLength: 100 }),
  notes: fc.array(noteArb, { maxLength: 100 }),
  timer: timerStateArb,
  customization: customizationArb
});
```

**Example Property Tests**:

```javascript
// Feature: todo-list-life-dashboard, Property 1: Time-Appropriate Greeting
describe('Property 1: Time-Appropriate Greeting', () => {
  test('should return correct greeting for any time of day', () => {
    fc.assert(
      fc.property(hourArb, (hour) => {
        const greeting = getGreetingText(hour);
        
        if (hour >= 5 && hour < 12) {
          return greeting === 'Good morning';
        } else if (hour >= 12 && hour < 17) {
          return greeting === 'Good afternoon';
        } else if (hour >= 17 && hour < 21) {
          return greeting === 'Good evening';
        } else {
          return greeting === 'Good night';
        }
      }),
      testConfig
    );
  });
});

// Feature: todo-list-life-dashboard, Property 2: State Persistence Round-Trip
describe('Property 2: State Persistence Round-Trip', () => {
  test('should preserve state through save and load cycle', () => {
    fc.assert(
      fc.property(appStateArb, (state) => {
        // Save state
        StorageAdapter.save('test', state);
        
        // Load state
        const loaded = StorageAdapter.load('test');
        
        // Verify equivalence
        return JSON.stringify(state) === JSON.stringify(loaded);
      }),
      testConfig
    );
  });
});

// Feature: todo-list-life-dashboard, Property 7: Task Addition Increases List Length
describe('Property 7: Task Addition Increases List Length', () => {
  test('should increase list length by one when adding valid task', () => {
    fc.assert(
      fc.property(
        fc.array(taskArb, { maxLength: 50 }),
        taskTextArb,
        (existingTasks, newTaskText) => {
          const initialLength = existingTasks.length;
          const component = new TodoListComponent(stateManager, 'container');
          
          // Set initial tasks
          stateManager.set('tasks', existingTasks);
          
          // Add new task
          component.addTask(newTaskText);
          
          // Verify length increased by one
          const finalTasks = stateManager.get('tasks');
          return finalTasks.length === initialLength + 1;
        }
      ),
      testConfig
    );
  });
});

// Feature: todo-list-life-dashboard, Property 10: Task Toggle Idempotence
describe('Property 10: Task Toggle Idempotence', () => {
  test('should return to original state after toggling twice', () => {
    fc.assert(
      fc.property(taskArb, (task) => {
        const component = new TodoListComponent(stateManager, 'container');
        const originalCompleted = task.completed;
        
        // Toggle twice
        component.toggleTask(task.id);
        component.toggleTask(task.id);
        
        // Verify back to original state
        const finalTask = stateManager.get('tasks').find(t => t.id === task.id);
        return finalTask.completed === originalCompleted;
      }),
      testConfig
    );
  });
});

// Feature: todo-list-life-dashboard, Property 17: Export-Import Round-Trip
describe('Property 17: Export-Import Round-Trip', () => {
  test('should preserve state through export and import', () => {
    fc.assert(
      fc.property(appStateArb, (state) => {
        stateManager.setState(state);
        
        // Export to JSON
        const exported = stateManager.exportData();
        
        // Import from JSON
        stateManager.importData(exported);
        
        // Verify equivalence
        const imported = stateManager.getState();
        return JSON.stringify(state) === JSON.stringify(imported);
      }),
      testConfig
    );
  });
});
```

### Test Coverage Goals

- **Line Coverage**: Minimum 80% for all modules
- **Branch Coverage**: Minimum 75% for conditional logic
- **Function Coverage**: 100% for public APIs
- **Property Coverage**: 100% of correctness properties must have corresponding property tests

### Testing Best Practices

1. **Isolation**: Each test should be independent and not rely on other tests
2. **Cleanup**: Reset state and DOM between tests
3. **Mocking**: Mock Local Storage and external dependencies (Audio API, etc.)
4. **Descriptive Names**: Test names should clearly describe what is being tested
5. **Fast Execution**: Unit tests should run in milliseconds; property tests in seconds
6. **Deterministic**: Tests should produce consistent results (seed random generators if needed)

### Continuous Integration

Tests should run automatically on:
- Every commit to version control
- Pull request creation and updates
- Before deployment to production

**CI Configuration** (example for GitHub Actions):
```yaml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm install
      - run: npm test -- --coverage
      - run: npm run test:properties
```

### Manual Testing Checklist

While automated tests provide comprehensive coverage, certain aspects require manual verification:

- [ ] Visual appearance across different browsers (Chrome, Firefox, Safari, Edge)
- [ ] Touch interactions on mobile devices
- [ ] Responsive layout at various viewport sizes
- [ ] Audio alert plays correctly when timer completes
- [ ] Accessibility with screen readers
- [ ] Performance with large datasets (100+ tasks and notes)
- [ ] Local Storage quota exceeded scenario
- [ ] Import/export file download and upload flow

