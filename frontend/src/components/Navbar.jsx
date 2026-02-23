import React from 'react'

const Navbar = ({ user, onLogout }) => {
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

                {user ? (
                    <div className="flex items-center space-x-4">
                        <div className="text-right">
                            <div className="text-sm font-semibold text-gray-800">{user.username}</div>
                            <div className="text-xs text-gray-500 capitalize">{user.role} dashboard</div>
                        </div>
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                            {user.role === 'teacher' ? 'Teacher' : 'Student'}
                        </span>
                        <button
                            onClick={onLogout}
                            className="px-3 py-2 rounded-lg text-xs font-semibold text-gray-600 hover:text-red-600 hover:bg-red-50 transition-colors"
                        >
                            Logout
                        </button>
                    </div>
                ) : (
                    <div className="text-sm text-gray-500">
                        Please sign in to access your dashboard
                    </div>
                )}
            </div>
        </nav>
    )
}

export default Navbar
