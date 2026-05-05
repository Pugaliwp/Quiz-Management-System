import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import api from '../../services/api';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const TeacherResults = () => {
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchResults = async () => {
            try {
                const res = await api.get('/results/all');
                setResults(res.data);
                setLoading(false);
            } catch (err) {
                console.error('Failed to fetch results');
                setLoading(false);
            }
        };
        fetchResults();
    }, []);

    if (loading) return <div>Loading...</div>;

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />
            <main className="max-w-7xl mx-auto px-6 py-8">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-slate-900">Student Results Overview</h1>
                    <Link to="/teacher" className="text-indigo-600 font-medium hover:underline flex items-center gap-2">
                        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
                    </Link>
                </div>

                {results.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
                        <p className="text-slate-500">No students have taken your quizzes yet.</p>
                    </div>
                ) : (
                    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200">
                                    <th className="p-4 font-semibold text-slate-700">Student Name</th>
                                    <th className="p-4 font-semibold text-slate-700">Quiz Title</th>
                                    <th className="p-4 font-semibold text-slate-700">Score</th>
                                    <th className="p-4 font-semibold text-slate-700">Date Taken</th>
                                </tr>
                            </thead>
                            <tbody>
                                {results.map((result, index) => (
                                    <tr key={result.result_id} className={`border-b border-slate-100 hover:bg-slate-50 ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}`}>
                                        <td className="p-4 text-slate-800 font-medium">{result.student_name}</td>
                                        <td className="p-4 text-slate-600">{result.quiz_title}</td>
                                        <td className="p-4 text-indigo-600 font-bold">{result.score}</td>
                                        <td className="p-4 text-slate-500 text-sm">{new Date(result.date).toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>
        </div>
    );
};

export default TeacherResults;
