import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import api from '../../services/api';
import { Plus, Settings, Trash2 } from 'lucide-react';

const TeacherDashboard = () => {
    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchQuizzes();
    }, []);

    const fetchQuizzes = async () => {
        try {
            const res = await api.get('/quiz/all');
            setQuizzes(res.data);
            setLoading(false);
        } catch (err) {
            console.error('Failed to fetch quizzes');
            setLoading(false);
        }
    };

    const deleteQuiz = async (id) => {
        if (!window.confirm('Are you sure you want to delete this quiz?')) return;
        try {
            await api.delete(`/quiz/${id}`);
            fetchQuizzes();
        } catch (err) {
            console.error('Failed to delete quiz');
        }
    };

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />
            <main className="max-w-7xl mx-auto px-6 py-8">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-slate-900">Teacher Dashboard</h1>
                    <Link to="/teacher/quiz/create" className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 transition">
                        <Plus className="w-5 h-5" /> Create Quiz
                    </Link>
                </div>

                {loading ? (
                    <div>Loading...</div>
                ) : quizzes.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
                        <p className="text-slate-500 mb-4">You haven't created any quizzes yet.</p>
                        <Link to="/teacher/quiz/create" className="text-indigo-600 font-semibold hover:underline">Create your first quiz</Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {quizzes.map((quiz) => (
                            <div key={quiz.quiz_id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col">
                                <h3 className="text-xl font-bold text-slate-900 mb-2">{quiz.title}</h3>
                                <p className="text-slate-500 mb-4">Duration: {quiz.duration} mins</p>
                                
                                <div className="mt-auto pt-4 border-t border-slate-100 flex gap-2">
                                    <Link to={`/teacher/quiz/${quiz.quiz_id}/manage`} className="flex-1 bg-indigo-50 text-indigo-700 text-center py-2 rounded-lg font-medium hover:bg-indigo-100 transition flex items-center justify-center gap-2">
                                        <Settings className="w-4 h-4" /> Manage
                                    </Link>
                                    <button onClick={() => deleteQuiz(quiz.quiz_id)} className="px-3 py-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
};

export default TeacherDashboard;
