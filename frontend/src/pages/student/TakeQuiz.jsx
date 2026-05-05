import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Clock, CheckCircle, AlertTriangle } from 'lucide-react';

const TakeQuiz = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [quiz, setQuiz] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [sections, setSections] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Quiz taking state
    const [started, setStarted] = useState(false);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState({}); // { q_id: 'A' }
    const [timeLeft, setTimeLeft] = useState(0);
    const [submitted, setSubmitted] = useState(false);
    const [finalScore, setFinalScore] = useState(null);

    useEffect(() => {
        const fetchQuizData = async () => {
            try {
                const [quizRes, sectionRes, questionRes] = await Promise.all([
                    api.get(`/quiz/${id}`),
                    api.get(`/section/${id}`),
                    api.get(`/question/${id}`)
                ]);
                setQuiz(quizRes.data);
                setSections(sectionRes.data);
                setQuestions(questionRes.data);
                setTimeLeft(quizRes.data.duration * 60);
                setLoading(false);
            } catch (err) {
                console.error('Failed to load quiz');
                setLoading(false);
            }
        };
        fetchQuizData();
    }, [id]);

    useEffect(() => {
        let timer;
        if (started && !submitted && timeLeft > 0) {
            timer = setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 1) {
                        clearInterval(timer);
                        handleSubmit();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [started, submitted, timeLeft]);

    const handleStart = () => setStarted(true);

    const handleAnswerSelect = (qId, option) => {
        setAnswers(prev => ({ ...prev, [qId]: option }));
    };

    const handleSubmit = async () => {
        setSubmitted(true);
        // Format answers for API: [{ q_id: 1, selected_option: 'A' }]
        const formattedAnswers = Object.entries(answers).map(([q_id, selected_option]) => ({
            q_id: parseInt(q_id),
            selected_option
        }));

        try {
            const res = await api.post('/student/submit', { quizId: id, answers: formattedAnswers });
            setFinalScore(res.data.score);
        } catch (err) {
            console.error('Submission failed', err);
            alert('Failed to submit quiz');
        }
    };

    if (loading) return <div className="flex justify-center items-center h-screen bg-slate-50">Loading quiz...</div>;
    if (!quiz) return <div className="text-center mt-20">Quiz not found</div>;

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    if (submitted) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-6" />
                    <h2 className="text-3xl font-bold text-slate-900 mb-2">Quiz Completed!</h2>
                    <p className="text-slate-600 mb-8">Your answers have been submitted successfully.</p>
                    
                    {finalScore !== null && (
                        <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-6 mb-8">
                            <p className="text-sm text-indigo-600 font-semibold uppercase tracking-wider mb-1">Your Score</p>
                            <p className="text-5xl font-black text-indigo-900">{finalScore}</p>
                        </div>
                    )}
                    
                    <button 
                        onClick={() => navigate('/student')}
                        className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    if (!started) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
                <div className="max-w-lg w-full bg-white rounded-2xl shadow-xl p-8 text-center border border-slate-200">
                    <h1 className="text-3xl font-bold text-slate-900 mb-4">{quiz.title}</h1>
                    <div className="flex justify-center items-center gap-6 mb-8">
                        <div className="flex items-center gap-2 text-slate-600 bg-slate-100 px-4 py-2 rounded-lg">
                            <Clock className="w-5 h-5 text-indigo-500" />
                            <span className="font-semibold">{quiz.duration} Minutes</span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-600 bg-slate-100 px-4 py-2 rounded-lg">
                            <AlertTriangle className="w-5 h-5 text-amber-500" />
                            <span className="font-semibold">{questions.length} Questions</span>
                        </div>
                    </div>
                    <div className="text-left bg-blue-50 text-blue-800 p-4 rounded-lg text-sm mb-8">
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Ensure you have a stable internet connection.</li>
                            <li>Do not refresh the page during the quiz.</li>
                            <li>The quiz will automatically submit when the timer ends.</li>
                        </ul>
                    </div>
                    <button 
                        onClick={handleStart}
                        className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
                    >
                        Start Quiz Now
                    </button>
                </div>
            </div>
        );
    }

    const currentQuestion = questions[currentQuestionIndex];
    const isLastQuestion = currentQuestionIndex === questions.length - 1;

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            {/* Quiz Header */}
            <header className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-10 flex justify-between items-center shadow-sm">
                <div>
                    <h1 className="text-xl font-bold text-slate-900">{quiz.title}</h1>
                    <p className="text-sm text-slate-500">Question {currentQuestionIndex + 1} of {questions.length}</p>
                </div>
                <div className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-lg font-bold ${timeLeft < 60 ? 'bg-red-100 text-red-700 animate-pulse' : 'bg-indigo-100 text-indigo-700'}`}>
                    <Clock className="w-5 h-5" />
                    {formatTime(timeLeft)}
                </div>
            </header>

            {/* Quiz Content */}
            <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-8 flex flex-col">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 flex-1">
                    <h2 className="text-xl font-semibold text-slate-800 mb-8 leading-relaxed">
                        <span className="text-indigo-500 mr-2">{currentQuestionIndex + 1}.</span> 
                        {currentQuestion.question_text}
                    </h2>

                    <div className="space-y-4">
                        {['A', 'B', 'C', 'D'].map((opt) => {
                            const optText = currentQuestion[`option${opt}`];
                            const isSelected = answers[currentQuestion.q_id] === opt;
                            return (
                                <button
                                    key={opt}
                                    onClick={() => handleAnswerSelect(currentQuestion.q_id, opt)}
                                    className={`w-full text-left p-5 rounded-xl border-2 transition-all ${
                                        isSelected 
                                            ? 'border-indigo-600 bg-indigo-50 shadow-md transform scale-[1.01]' 
                                            : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                                    }`}
                                >
                                    <div className="flex items-center">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold mr-4 transition-colors ${
                                            isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'
                                        }`}>
                                            {opt}
                                        </div>
                                        <span className={`text-lg ${isSelected ? 'text-indigo-900 font-medium' : 'text-slate-700'}`}>
                                            {optText}
                                        </span>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Navigation Footer */}
                <div className="mt-6 flex justify-between items-center">
                    <button
                        disabled={currentQuestionIndex === 0}
                        onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
                        className={`px-6 py-3 rounded-lg font-semibold transition ${
                            currentQuestionIndex === 0 
                                ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                                : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 shadow-sm'
                        }`}
                    >
                        Previous
                    </button>

                    {isLastQuestion ? (
                        <button
                            onClick={handleSubmit}
                            className="px-8 py-3 bg-green-600 text-white rounded-lg font-bold shadow-md hover:bg-green-700 hover:shadow-lg transition-all"
                        >
                            Submit Quiz
                        </button>
                    ) : (
                        <button
                            onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
                            className="px-8 py-3 bg-indigo-600 text-white rounded-lg font-bold shadow-md hover:bg-indigo-700 hover:shadow-lg transition-all"
                        >
                            Next Question
                        </button>
                    )}
                </div>
            </main>
        </div>
    );
};

export default TakeQuiz;
