import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { PlayCircle, Award, Clock } from 'lucide-react';

const StudentDashboard = () => {
    const { user } = useContext(AuthContext);
    const [quizzes, setQuizzes] = useState([]);
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('available'); // 'available' or 'results'

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [quizzesRes, resultsRes] = await Promise.all([
                    api.get('/student/quizzes'),
                    api.get(`/student/results/${user.id}`)
                ]);
                setQuizzes(quizzesRes.data);
                setResults(resultsRes.data);
                setLoading(false);
            } catch (err) {
                console.error('Failed to fetch student data');
                setLoading(false);
            }
        };
        fetchData();
    }, [user.id]);

    if (loading) return <div>Loading...</div>;

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />
            <main className="max-w-6xl mx-auto px-6 py-8">
                <h1 className="text-3xl font-bold text-slate-900 mb-8">Student Dashboard</h1>

                {/* Tabs */}
                <div className="flex border-b border-slate-200 mb-8">
                    <button 
                        onClick={() => setActiveTab('available')}
                        className={`py-3 px-6 font-medium text-sm transition border-b-2 ${activeTab === 'available' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                    >
                        Available Quizzes
                    </button>
                    <button 
                        onClick={() => setActiveTab('results')}
                        className={`py-3 px-6 font-medium text-sm transition border-b-2 ${activeTab === 'results' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                    >
                        My Results
                    </button>
                </div>

                {/* Available Quizzes */}
                {activeTab === 'available' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {quizzes.length === 0 ? (
                            <div className="col-span-full py-12 text-center text-slate-500 bg-white rounded-xl border border-slate-200">
                                No quizzes available right now.
                            </div>
                        ) : quizzes.map(quiz => (
                            <div key={quiz.quiz_id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col hover:shadow-md transition">
                                <h3 className="text-xl font-bold text-slate-900 mb-2">{quiz.title}</h3>
                                <p className="text-slate-500 mb-4 flex items-center gap-2">
                                    <Clock className="w-4 h-4" /> {quiz.duration} mins
                                </p>
                                <p className="text-sm text-slate-400 mb-6">By: {quiz.creator_name}</p>
                                
                                <Link 
                                    to={`/student/quiz/${quiz.quiz_id}`} 
                                    className="mt-auto bg-indigo-600 text-white text-center py-3 rounded-lg font-semibold hover:bg-indigo-700 transition flex items-center justify-center gap-2"
                                >
                                    <PlayCircle className="w-5 h-5" /> Start Quiz
                                </Link>
                            </div>
                        ))}
                    </div>
                )}

                {/* My Results */}
                {activeTab === 'results' && (
                    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                        {results.length === 0 ? (
                            <div className="py-12 text-center text-slate-500">
                                You haven't taken any quizzes yet.
                            </div>
                        ) : (
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200">
                                        <th className="p-4 font-semibold text-slate-700">Quiz Title</th>
                                        <th className="p-4 font-semibold text-slate-700">Score</th>
                                        <th className="p-4 font-semibold text-slate-700">Date Taken</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {results.map((result, index) => (
                                        <tr key={result.result_id} className={`border-b border-slate-100 hover:bg-slate-50 ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}`}>
                                            <td className="p-4 text-slate-800 font-medium">{result.title}</td>
                                            <td className="p-4 text-indigo-600 font-bold flex items-center gap-2">
                                                <Award className="w-4 h-4 text-indigo-500" /> {result.score}
                                            </td>
                                            <td className="p-4 text-slate-500 text-sm">{new Date(result.date).toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
};

export default StudentDashboard;
