<<<<<<< Updated upstream
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";

import AppLayout from "./components/layout/AppLayout";
import Dashboard from "./pages/Dashboard";

import "./App.scss";

function PlaceholderPage({ title, description }) {
=======
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { MedicationProvider } from "./context/MedicationContext";

import AppLayout from "./components/layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import Schedule from "./pages/Schedule";
import Assistant from "./pages/Assistant";
import Profile from "./pages/Profile";
import History from "./pages/History";

import "./App.scss";

function NotFound() {
>>>>>>> Stashed changes
  return (
    <section className="page-placeholder">
      <p className="eyebrow">404</p>
      <h1>Page not found</h1>
      <p className="muted-text">That page does not exist.</p>
    </section>
  );
}

function App() {
  return (
    <ThemeProvider>
<<<<<<< Updated upstream
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Dashboard />} />

            <Route
              path="/assistant"
              element={
                <PlaceholderPage
                  title="AI Assistant"
                  description="Your medication assistant will be built here."
                />
              }
            />

            <Route
              path="/schedule"
              element={
                <PlaceholderPage
                  title="Medication Schedule"
                  description="Manage your medication routine here."
                />
              }
            />

            <Route
              path="/profile"
              element={
                <PlaceholderPage
                  title="Your Profile"
                  description="Your personal details and preferences will appear here."
                />
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
=======
      <MedicationProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<AppLayout />}>
              <Route index element={<Navigate to="/elder/today" replace />} />
              <Route path="elder/today" element={<Dashboard />} />
              <Route path="elder/medicines" element={<Schedule />} />
              <Route path="elder/medicines/new" element={<Schedule startWithForm />} />
              <Route path="elder/history" element={<History />} />
              <Route path="elder/assistant" element={<Assistant />} />
              <Route path="profile" element={<Profile />} />
            </Route>
            <Route path="/login" element={<Navigate to="/" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </MedicationProvider>
>>>>>>> Stashed changes
    </ThemeProvider>
  );
}

export default App;