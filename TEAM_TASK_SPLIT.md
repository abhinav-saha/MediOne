# MediOne — 2-Person Task Distribution & Implementation Guide

**Project:** MediOne (Medicine Companion for Elderly — Adherence + Safety)  
**Challenge:** Microland Hackathon — Scenario 2  
**Target Architecture:** Hybrid Mobile App (Native Android Shell + React WebView + Node/Express Backend + Gemini AI)

---

## 1. What Is Already Completed

Before dividing remaining work, here is the current state in the repository (`dev` branch):

- [x] **Frontend Product Modules** (`web/FRONTEND`):
  - Daily Adherence Dashboard (`Dashboard.jsx`, `NextDose.jsx`, `DailyProgress.jsx`, `MedicationTimeline.jsx`, `RefillAlerts.jsx`).
  - Medication Routine Management (`Schedule.jsx`, `MedicationCard.jsx`, `MedicationForm.jsx` modal).
  - Dose History & 7-Day Adherence Trends (`History.jsx`).
  - Multi-Elder Caregiver Portal (`CaregiverDashboard.jsx` with switcher for Grandma, Grandpa, and new senior registration).
  - Dark/Light Theme Persistence (Coffee-Gold & White-Yellow).
  - Resilient Offline / Demo Local Cache (`medicationService.js`).
- [x] **Backend Baseline** (`web/BACKEND`):
  - Prisma Schema with PostgreSQL (`User`, `Medication`, `ScheduleRule`, `DoseInstance`, `CareRelationship`).
  - JWT Authentication routes (`/api/auth/register`, `/api/auth/login`, `/api/auth/me`).
  - Medication CRUD & Dose Status APIs (`/api/medications`, `/api/doses/today`, `/api/doses/:id/status`).
- [x] **AI Core Service** (`web/BACKEND/src/services/ai.service.js` on `main`):
  - Google Gemini integration with safety prompts and image vision processing.

---

## 2. The 2-Person Task Split

To fulfill all requirements of **Slide 3** (*Native shell + WebView, Must-have Native features, Agentic AI with Trust & Control*), the remaining work is split cleanly into two independent tracks:

```text
                                  MediOne Project
                                         │
                 ┌───────────────────────┴───────────────────────┐
                 │                                               │
           ▼ Track 1 (Person 1)                            ▼ Track 2 (Person 2)
      Mobile Native Shell & APIs                     Agentic AI & Approval Flow
   ─────────────────────────────────              ───────────────────────────────────
   • Local Dose Push Reminders                    • Re-integrate Gemini AI Routes
   • Biometric Caregiver Lock                     • Connect React Assistant UI
   • Mobile Voice Input (Mic)                     • AI Schedule Draft "Approve" Card
   • Android Studio & APK Build                   • Synthetic Demo Prescriptions & Pitch
```

---

## Track 1: Person 1 — Mobile Native Shell & Capabilities

> **Goal:** Deliver the required hybrid mobile app with native phone capabilities (Notifications, Biometrics, Offline, and Mobile Voice).

### Git Branch
```powershell
git checkout dev
git pull origin dev
git checkout -b feature/native-mobile-shell
```

### Action Items

#### Task 1.1: Local Push Notifications for Scheduled Doses
- **Package:** `@capacitor/local-notifications`
- **Objective:** When a dose time (e.g. 08:00 AM) arrives, trigger a native Android notification on the senior's phone with sound and vibration.
- **Commands:**
  ```powershell
  cd web/FRONTEND
  npm install @capacitor/local-notifications
  npx cap sync android
  ```
- **File to create:** `web/FRONTEND/src/services/native/notificationService.js`
  - Function `scheduleDoseReminder(medicineName, timeStr)`
  - Call this function automatically when a new medicine is added in `MedicationForm.jsx`.

#### Task 1.2: Biometric Caregiver Lock
- **Package:** `@aparajita/capacitor-biometric-auth`
- **Objective:** When entering the Caregiver Dashboard or editing a prescription, prompt for Fingerprint / Face ID biometric authentication before granting access.
- **Commands:**
  ```powershell
  cd web/FRONTEND
  npm install @aparajita/capacitor-biometric-auth
  npx cap sync android
  ```
- **File to create:** `web/FRONTEND/src/services/native/biometricService.js`
  - Function `verifyBiometrics(reason)` with fallback to PIN/password.

#### Task 1.3: Mobile Voice Input (Speech-to-Text)
- **Objective:** Add a microphone button in `ChatInput.jsx` so elderly users can speak their symptoms or medication questions instead of typing.
- **Implementation:** Use browser/Capacitor Web Speech API (`window.webkitSpeechRecognition`).

#### Task 1.4: Android Studio Build & APK Generation
- Build frontend:
  ```powershell
  cd web/FRONTEND
  npm run build
  ```
- Sync into native Android wrapper:
  ```powershell
  cd ..
  npx cap sync android
  ```
- Open in Android Studio:
  ```powershell
  npx cap open android
  ```
- Generate Debug APK or run directly on USB connected device / emulator.

---

## Track 2: Person 2 — Agentic AI Workflow & Trust/Control Approval

> **Goal:** Deliver the bounded Agentic AI workflow required by Slide 3 (*"AI takes goal + context, completes task using app tools, shows why, and user approves before action"*).

### Git Branch
```powershell
git checkout dev
git pull origin dev
git checkout -b feature/ai-workflow-approval
```

### Action Items

#### Task 2.1: Re-integrate Gemini AI Routes into Active Backend
- **Objective:** Pushkal’s PR branched before Abhinav’s Gemini AI commits landed on `main`. Bring `ai.routes.js`, `ai.controller.js`, `ai.service.js`, and `prompts.js` into the current Express server.
- **File:** `web/BACKEND/src/app.js`
  - Add: `import aiRoutes from './routes/ai.routes.js';`
  - Mount: `app.use('/api/ai', aiRoutes);`
- **Verify:** `POST http://localhost:3001/api/ai/chat` responds to text and prescription image uploads with Gemini API.

#### Task 2.2: Connect the Assistant Chat UI
- **Objective:** Wire `web/FRONTEND/src/pages/Assistant.jsx` to live AI backend using `aiService.js`.
- Enable:
  - Text prompts ("I take Metformin and Lisinopril, make a schedule").
  - Prescription image upload (drag-and-drop or camera capture).
  - Loading skeleton & streaming state.
  - Safe medical disclaimer banner ("Consult a physician before altering routines").

#### Task 2.3: "Trust & Control" Schedule Draft Card (Approve Action)
- **Slide 3 Requirement:** *"Trust & control: AI shows why, and user approves before any action"*.
- **Implementation:**
  - When the AI assistant suggests a schedule proposal, format the response with a structured JSON action payload.
  - Render an interactive **"Proposed Schedule Draft"** card in chat showing:
    - Medicines identified (e.g. Metformin 500mg, Lisinopril 10mg)
    - Suggested times (08:00 AM Breakfast, 08:00 PM Dinner)
    - Conflict check ("No direct interaction, but verify with pharmacist")
    - **[Approve & Add to Routine]** button.
  - When the user clicks **Approve**, call `addMedication()` from `MedicationContext` so it instantly appears on their live Dashboard!

#### Task 2.4: Synthetic Demo Prescriptions & Presentation Pitch
- Prepare 2 synthetic (fake/mock) prescription photos for the live demo:
  - *Prescription 1:* Legible BP + Diabetes prescription (demonstrates extraction & schedule generation).
  - *Prescription 2:* Blurry / ambiguous prescription (demonstrates safety fallback: AI flags *"Unclear handwriting — ask pharmacist"* rather than hallucinating).

---

## 3. Zero Merge Conflicts Guarantee

Because the tasks are strictly separated by directories:
- **Person 1** modifies: `web/android/`, `web/FRONTEND/src/services/native/`, `ChatInput.jsx`.
- **Person 2** modifies: `web/BACKEND/src/routes/ai.*`, `web/FRONTEND/src/pages/Assistant.jsx`.

Neither person will overwrite the other's files. When both branches are complete, you can merge both into `dev`:

```powershell
git checkout dev
git pull origin dev
git merge feature/native-mobile-shell
git merge feature/ai-workflow-approval
git push origin dev
```

---

## 4. Live Demo Flow for Hackathon Judges (30-Minute Presentation)

Prepare these 3 seamless flows to show all challenge requirements:

| Flow | What to show the judges | Features demonstrated |
|---|---|---|
| **Flow A: Senior Routine & Adherence** | 1. Sign in as Grandma Eleanor.<br>2. View upcoming Metformin dose.<br>3. Click "Mark as Taken" -> Stock decrements, progress bar hits 75%.<br>4. Show History page with 7-day adherence trend. | Web Layer, Medicine CRUD, Dose Tracking, Offline Cache. |
| **Flow B: Agentic AI with Trust & Control** | 1. Open AI Assistant.<br>2. Upload synthetic prescription or ask *"I have BP + diabetes meds, make a schedule"*.<br>3. AI explains why and presents draft schedule.<br>4. Click "Approve & Activate" -> automatically added to routine. | Agentic AI (bounded), Multimodal Vision, Safety Guardrails, Human Approval. |
| **Flow C: Caregiver Portal & Native Shell** | 1. Switch to Caregiver Dashboard.<br>2. Show multi-elder monitoring (switch between Grandma and Grandpa).<br>3. Show low-stock refill alert.<br>4. Demo native notification on mobile / emulator. | Hybrid Mobile Shell, Caregiver Monitoring, Native Notifications. |
