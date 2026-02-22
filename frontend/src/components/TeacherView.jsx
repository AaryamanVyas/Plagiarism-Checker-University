import React, { useState, useEffect } from 'react'
import axios from 'axios'
import ReportModal from './ReportModal'
import { toast } from 'react-hot-toast'

const TeacherView = () => {
    const [submissions, setSubmissions] = useState([])
    const [loading, setLoading] = useState(true)
    const [selectedID, setSelectedID] = useState(null)

    useEffect(() => {
        fetchSubmissions()
    }, [])

    const fetchSubmissions = async () => {
        try {
            const response = await axios.get('http://localhost:8000/submissions')
            setSubmissions(response.data)
        } catch (error) {
            toast.error('Failed to load submissions')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Submissions Dashboard</h1>
                    <p className="text-gray-500">Monitor student assignments and similarity scores.</p>
                </div>
                <button
                    onClick={fetchSubmissions}
                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                {loading ? (
                    <div className="p-20 flex justify-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                    </div>
                ) : submissions.length === 0 ? (
                    <div className="p-20 text-center">
                        <p className="text-gray-500 text-lg">No submissions found yet.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Student Name</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Subject</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Similarity Score</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {submissions.map((sub) => (
                                    <tr key={sub.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-gray-900">{sub.student_name}</div>
                                        </td>
                                        <td className="px-6 py-4 text-gray-500">{sub.subject}</td>
                                        <td className="px-6 py-4 text-gray-500">
                                            {new Date(sub.date).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${sub.similarity_score > 50
                                                    ? 'bg-red-50 text-red-700 border-red-200'
                                                    : sub.similarity_score > 20
                                                        ? 'bg-yellow-50 text-yellow-700 border-yellow-200'
                                                        : 'bg-green-50 text-green-700 border-green-200'
                                                }`}>
                                                {sub.similarity_score.toFixed(1)}%
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => setSelectedID(sub.id)}
                                                className="text-indigo-600 hover:text-indigo-900 font-semibold text-sm transition-colors"
                                            >
                                                View Report
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {selectedID && (
                <ReportModal
                    submissionID={selectedID}
                    onClose={() => setSelectedID(null)}
                />
            )}
        </div>
    )
}

export default TeacherView
