import React, { useState } from 'react'
import axios from 'axios'
import { toast } from 'react-hot-toast'

const StudentView = () => {
    const [formData, setFormData] = useState({
        student_name: '',
        subject: '',
        text_content: ''
    })
    const [file, setFile] = useState(null)
    const [processing, setProcessing] = useState(false)
    const [result, setResult] = useState(null)

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleFileChange = (e) => {
        setFile(e.target.files[0])
        if (e.target.files[0]) {
            setFormData({ ...formData, text_content: '' }) // Clear text if file is chosen
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!formData.student_name || !formData.subject) {
            toast.error('Please fill in name and subject')
            return
        }
        if (!formData.text_content && !file) {
            toast.error('Please provide assignment content or a file')
            return
        }

        setProcessing(true)
        setResult(null)

        const data = new FormData()
        data.append('student_name', formData.student_name)
        data.append('subject', formData.subject)
        if (file) {
            data.append('file', file)
        } else {
            data.append('text_content', formData.text_content)
        }

        try {
            const response = await axios.post('http://localhost:8000/submit', data)
            setResult(response.data)
            toast.success('Assignment submitted successfully!')
        } catch (error) {
            console.error(error)
            toast.error('Submission failed. Make sure the backend is running.')
        } finally {
            setProcessing(false)
        }
    }

    return (
        <div className="max-w-3xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                <div className="bg-indigo-600 px-8 py-6">
                    <h2 className="text-2xl font-bold text-white">Submit Assignment</h2>
                    <p className="text-indigo-100 mt-1">Check your work for originality before final submission.</p>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Student Name</label>
                            <input
                                type="text"
                                name="student_name"
                                value={formData.student_name}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                                placeholder="Enter your full name"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Subject</label>
                            <input
                                type="text"
                                name="subject"
                                value={formData.subject}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                                placeholder="e.g. Computer Science"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Assignment Content</label>
                        <textarea
                            name="text_content"
                            value={formData.text_content}
                            onChange={handleInputChange}
                            disabled={!!file}
                            rows="8"
                            className={`w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all ${file ? 'bg-gray-50 opacity-50' : ''}`}
                            placeholder="Paste your assignment text here..."
                        ></textarea>
                    </div>

                    <div className="relative">
                        <div className="absolute inset-0 flex items-center" aria-hidden="true">
                            <div className="w-full border-t border-gray-200"></div>
                        </div>
                        <div className="relative flex justify-center">
                            <span className="px-3 bg-white text-sm text-gray-500">OR</span>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Upload File (.txt only for now)</label>
                        <input
                            type="file"
                            onChange={handleFileChange}
                            accept=".txt"
                            className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className={`w-full py-4 rounded-xl text-white font-bold text-lg shadow-lg transform transition-all active:scale-[0.98] ${processing
                                ? 'bg-indigo-400 cursor-not-allowed'
                                : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-200'
                            }`}
                    >
                        {processing ? (
                            <span className="flex items-center justify-center">
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Processing AI Scan...
                            </span>
                        ) : 'Submit for Originality Check'}
                    </button>
                </form>

                {result && (
                    <div className="p-8 bg-gray-50 border-t border-gray-100 animate-fade-in">
                        <h3 className="text-xl font-bold text-gray-800 mb-4">Scan Results</h3>
                        <div className="flex items-center space-x-6 p-6 bg-white rounded-2xl shadow-sm border border-gray-100">
                            <div className={`w-24 h-24 rounded-full flex items-center justify-center border-8 ${result.similarity_score > 30 ? 'border-red-500 text-red-600' : 'border-green-500 text-green-600'
                                }`}>
                                <span className="text-xl font-bold">{Math.round(result.similarity_score)}%</span>
                            </div>
                            <div>
                                <p className="text-lg font-semibold text-gray-800">
                                    {result.similarity_score > 30 ? 'Plagiarism Detected!' : 'Work is likely Original'}
                                </p>
                                <p className="text-gray-500">
                                    Your similarity score is {result.similarity_score.toFixed(1)}%.
                                    {result.similarity_score > 30 ? ' Please review your sources.' : ' Great job!'}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default StudentView
