import { useState } from 'react'
import './index.css'
import LandingPage from './pages/LandingPage'
import Dashboard from './pages/Dashboard'

function App() {
  const [page, setPage] = useState('landing')

  if (page === 'dashboard') {
    return <Dashboard onHome={() => setPage('landing')} />
  }
  return <LandingPage onStart={() => setPage('dashboard')} />
}

export default App
