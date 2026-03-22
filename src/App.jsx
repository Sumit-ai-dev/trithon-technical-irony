import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { PatientProvider } from './context/PatientContext.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import LoginPage from './pages/LoginPage.jsx'
import HomePage from './pages/HomePage.jsx'
import PatientFormPage from './pages/PatientFormPage.jsx'
import ChatPage from './pages/ChatPage.jsx'
import ISLPage from './pages/ISLPage.jsx'
import DMOLoginPage from './pages/DMOLoginPage.jsx'
import DMODashboardPage from './pages/DMODashboardPage.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <PatientProvider>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/home" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
          <Route path="/patient" element={<ProtectedRoute><PatientFormPage /></ProtectedRoute>} />
          <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
          <Route path="/isl" element={<ProtectedRoute><ISLPage /></ProtectedRoute>} />
          <Route path="/dmo-login" element={<DMOLoginPage />} />
          <Route path="/dmo-dashboard" element={<DMODashboardPage />} />
        </Routes>
      </PatientProvider>
    </BrowserRouter>
  )
}
