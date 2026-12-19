import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AdminPage } from './pages/AdminPage'
import { ScreenPage } from './pages/ScreenPage'
import { TeamPage } from './pages/TeamPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ScreenPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/equipo" element={<TeamPage />} />
        <Route path="*" element={<Navigate replace to="/" />} />
      </Routes>
    </BrowserRouter>
  )
}
