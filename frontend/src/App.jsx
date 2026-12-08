
import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";

import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";

import LoginPage from "./pages/LoginPage";
import BookAppointmentPage from "./pages/BookAppointmentPage";
import MyAppointmentsPage from "./pages/MyAppointmentsPage";

const DoctorPanel = lazy(() => import("./pages/DoctorPanel"));


function App() {
  return (
    <>
      <NavBar />

      <Routes>
        <Route path="/" element={<LoginPage />} />

        <Route
          path="/book"
          element={
            <ProtectedRoute requiredRole="patient">
              <BookAppointmentPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-appointments"
          element={
            <ProtectedRoute requiredRole="patient">
              <MyAppointmentsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/doctor"
          element={
            <ProtectedRoute requiredRole="doctor">
              <Suspense fallback={<h2>Loading doctor tools…</h2>}>
                <DoctorPanel />
              </Suspense>
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
}

export default App;
