import React from 'react'

const Navbar = ({ currentView, setView }) => {
    return (
        <nav className="bg-white shadow-sm border-b">
            <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                <div className="flex items-center space-x-2">
                    <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    </div>
                    <span className="text-xl font-bold text-gray-800">VeriCheck</span>
                </div>
                <div className="flex space-x-1 bg-gray-100 p-1 rounded-xl">
                    <button
                        onClick={() => setView('student')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${currentView === 'student'
                                ? 'bg-white text-indigo-600 shadow-sm'
                                : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        Student
                    </button>
                    <button
                        onClick={() => setView('teacher')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${currentView === 'teacher'
                                ? 'bg-white text-indigo-600 shadow-sm'
                                : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        Teacher
                    </button>
                </div>
            </div>
        </nav>
    )
}

export default Navbar
