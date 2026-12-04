import { Navigate, Route, Routes } from 'react-router-dom'
import Header from './components/Header'
import HomePage from './pages/HomePage'
import PhrasesPage from './pages/PhrasesPage'
import TestsPage from './pages/TestsPage'
import ExamPage from './pages/ExamPage'
import LevelPage from './pages/LevelPage'
import RouteMeta from './components/RouteMeta'
import './App.css'

function App() {
  return (
    <div className="page">
      <RouteMeta />
      <Header />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/phrases" element={<PhrasesPage />} />
        <Route path="/tests" element={<TestsPage />} />
        <Route path="/level" element={<LevelPage />} />
        <Route path="/exam" element={<Navigate to="/exam/patent" replace />} />
        <Route path="/exam/:examType" element={<ExamPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <footer className="footer">
        <p>Школа LE — Онлайн уроки русского языка</p>
      </footer>
    </div>
  )
}

export default App
