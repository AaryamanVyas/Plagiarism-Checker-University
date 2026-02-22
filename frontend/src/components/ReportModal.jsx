import React, { useState, useEffect } from 'react'
import axios from 'axios'

const ReportModal = ({ submissionID, onClose }) => {
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchDetail = async () => {
            try {
                const response = await axios.get(`http://localhost:8000/submission/${submissionID}`)
                setData(response.data)
            } catch (error) {
                console.error(error)
            } finally {
                setLoading(false)
            }
        }
        fetchDetail()
    }, [submissionID])

    const renderHighlightedContent = (text, ngrams) => {
        if (!ngrams || ngrams.length === 0) return text

        // Sort ngrams by length descending to handle overlapping
        const sortedNgrams = [...ngrams].sort((a, b) => b.length - a.length)

        let highlightedText = text
        // Replace ngrams with a marker
        sortedNgrams.forEach((ng, idx) => {
            const regex = new RegExp(ng.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
            highlightedText = highlightedText.replace(regex, (match) => `[[HL|${match}]]`)
        })

        // Split and map to JSX
        const parts = highlightedText.split(/(\[\[HL\|.*?\]\])/)
        return parts.map((part, i) => {
            if (part.startsWith('[[HL|') && part.endsWith(']]')) {
                const content = part.substring(5, part.length - 2)
                return <mark key={i} className="highlight">{content}</mark>
            }
            return part
        })
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-opacity">
            <div className="bg-white w-full max-w-5xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-scale-in">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Plagiarism Report</h2>
                        <p className="text-sm text-gray-500">Analysis for {data?.student_name}'s submission</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                    >
                        <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="flex-grow overflow-y-auto p-8">
                    {loading ? (
                        <div className="flex justify-center p-20">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                        </div>
                    ) : (
                        <div className="space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="p-6 bg-indigo-50 rounded-2xl border border-indigo-100 text-center">
                                    <div className="text-sm font-semibold text-indigo-600 uppercase tracking-wider mb-1">Similarity Score</div>
                                    <div className="text-4xl font-black text-indigo-900">{data.similarity_score.toFixed(1)}%</div>
                                </div>
                                <div className="p-6 bg-amber-50 rounded-2xl border border-amber-100 text-center">
                                    <div className="text-sm font-semibold text-amber-600 uppercase tracking-wider mb-1">Common N-grams</div>
                                    <div className="text-4xl font-black text-amber-900">{data.common_ngrams.length}</div>
                                </div>
                                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                                    <div className="text-sm font-semibold text-slate-600 uppercase tracking-wider mb-1">Highest Match ID</div>
                                    <div className="text-4xl font-black text-slate-900">#{data.highest_match_id || 'N/A'}</div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <h3 className="text-lg font-bold text-gray-900 flex items-center">
                                        <span className="w-2 h-6 bg-indigo-600 rounded-full mr-2"></span>
                                        Submitted Content
                                    </h3>
                                    <div className="p-6 bg-white border border-gray-200 rounded-2xl text-gray-700 leading-relaxed whitespace-pre-wrap font-serif text-lg h-[400px] overflow-y-auto">
                                        {renderHighlightedContent(data.text_content, data.common_ngrams)}
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <h3 className="text-lg font-bold text-gray-900 flex items-center text-amber-700">
                                        <span className="w-2 h-6 bg-amber-500 rounded-full mr-2"></span>
                                        Comparison (Highest Match)
                                    </h3>
                                    {data.highest_match_id ? (
                                        <div className="p-6 bg-amber-50/30 border border-amber-200 rounded-2xl text-gray-700 leading-relaxed whitespace-pre-wrap font-serif text-lg h-[400px] overflow-y-auto">
                                            {renderHighlightedContent(data.highest_match_text, data.common_ngrams)}
                                        </div>
                                    ) : (
                                        <div className="p-6 bg-gray-50 border border-gray-200 rounded-2xl flex items-center justify-center h-[400px]">
                                            <p className="text-gray-400 italic">No similar document found for comparison.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default ReportModal
