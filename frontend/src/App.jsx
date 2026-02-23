import React, { useState, useEffect } from 'react'
import axios from 'axios'
import Navbar from './components/Navbar'
import StudentView from './components/StudentView'
import TeacherView from './components/TeacherView'
import { Toaster, toast } from 'react-hot-toast'

const STORAGE_KEY = 'vericheck_user'

function App() {
  const [user, setUser] = useState(null)
  const [authMode, setAuthMode] = useState('signin') // 'signin' | 'signup'
  const [authRole, setAuthRole] = useState('student') // used only for signup
  const [authForm, setAuthForm] = useState({ username: '', password: '' })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        setUser(JSON.parse(saved))
      } catch {
        window.localStorage.removeItem(STORAGE_KEY)
      }
    }
  }, [])

  const handleAuthChange = (e) => {
    setAuthForm({ ...authForm, [e.target.name]: e.target.value })
  }

  const handleAuthSubmit = async (e) => {
    e.preventDefault()
    if (!authForm.username || !authForm.password) {
      toast.error('Please fill in username and password')
      return
    }

    try {
      setSubmitting(true)
      if (authMode === 'signup') {
        await axios.post('http://localhost:8000/auth/signup', {
          username: authForm.username,
          password: authForm.password,
          role: authRole,
        })
        toast.success('Account created. You can now sign in.')
        setAuthMode('signin')
      } else {
        const response = await axios.post('http://localhost:8000/auth/login', {
          username: authForm.username,
          password: authForm.password,
        })
        const { access_token, user: apiUser } = response.data
        const mergedUser = {
          id: apiUser.id,
          username: apiUser.username,
          role: apiUser.role,
          token: access_token,
        }
        setUser(mergedUser)
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(mergedUser))
        toast.success(`Signed in as ${apiUser.role}`)
      }
    } catch (error) {
      console.error(error)
      const message = error.response?.data?.detail || 'Authentication failed'
      toast.error(Array.isArray(message) ? message[0].msg || 'Authentication failed' : message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleLogout = () => {
    setUser(null)
    window.localStorage.removeItem(STORAGE_KEY)
    toast.success('Logged out')
  }

  const renderAuthCard = () => (
    <div className="max-w-md mx-auto">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="px-8 py-6 bg-indigo-600 text-white">
          <h2 className="text-2xl font-bold">
            {authMode === 'signin' ? 'Sign in to VeriCheck' : 'Create your VeriCheck account'}
          </h2>
          <p className="text-indigo-100 mt-1 text-sm">
            {authMode === 'signin'
              ? 'Access your student or teacher dashboard.'
              : 'Choose your role and start using the plagiarism checker.'}
          </p>
        </div>

        <div className="px-8 pt-6">
          <div className="flex space-x-2 bg-gray-100 p-1 rounded-xl mb-4">
            <button
              type="button"
              onClick={() => setAuthMode('signin')}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                authMode === 'signin'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('signup')}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                authMode === 'signup'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Sign Up
            </button>
          </div>
        </div>

        <form onSubmit={handleAuthSubmit} className="px-8 pb-8 space-y-6">
          {authMode === 'signup' && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                I am a
              </label>
              <div className="flex space-x-2 bg-gray-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setAuthRole('student')}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                    authRole === 'student'
                      ? 'bg-white text-indigo-600 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => setAuthRole('teacher')}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                    authRole === 'teacher'
                      ? 'bg-white text-indigo-600 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Teacher
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Username</label>
            <input
              type="text"
              name="username"
              value={authForm.username}
              onChange={handleAuthChange}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
              placeholder="e.g. john.doe"
              autoComplete="username"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
            <input
              type="password"
              name="password"
              value={authForm.password}
              onChange={handleAuthChange}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
              placeholder="Enter a secure password"
              autoComplete={authMode === 'signin' ? 'current-password' : 'new-password'}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className={`w-full py-3 rounded-xl text-white font-semibold text-sm shadow-lg transform transition-all active:scale-[0.98] ${
              submitting
                ? 'bg-indigo-400 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-200'
            }`}
          >
            {submitting
              ? authMode === 'signin'
                ? 'Signing in...'
                : 'Creating account...'
              : authMode === 'signin'
              ? 'Sign In'
              : 'Sign Up'}
          </button>
        </form>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar user={user} onLogout={handleLogout} />
      <main className="flex-grow container mx-auto px-4 py-8">
        {!user ? (
          renderAuthCard()
        ) : user.role === 'teacher' ? (
          <TeacherView user={user} />
        ) : (
          <StudentView user={user} />
        )}
      </main>
      <Toaster position="bottom-right" />
    </div>
  )
}

export default App
