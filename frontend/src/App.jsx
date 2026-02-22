import React, { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import StudentView from './components/StudentView'
import TeacherView from './components/TeacherView'
import { Toaster, toast } from 'react-hot-toast'

function App() {
  const [view, setView] = useState('student') // 'student' or 'teacher'

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar currentView={view} setView={setView} />
      <main className="flex-grow container mx-auto px-4 py-8">
        {view === 'student' ? <StudentView /> : <TeacherView />}
      </main>
      <Toaster position="bottom-right" />
    </div>
  )
}

export default App
