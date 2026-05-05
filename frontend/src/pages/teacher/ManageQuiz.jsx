import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import api from '../../services/api';
import { Plus, ChevronDown, ChevronUp, Trash2 } from 'lucide-react';

const ManageQuiz = () => {
    const { id } = useParams();
    const [quiz, setQuiz] = useState(null);
    const [sections, setSections] = useState([]);
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);

    // Form states
    const [newSectionName, setNewSectionName] = useState('');
    const [newSectionMarks, setNewSectionMarks] = useState(1);
    const [showSectionForm, setShowSectionForm] = useState(false);

    const [activeSectionForQuestion, setActiveSectionForQuestion] = useState(null);
    const [qText, setQText] = useState('');
    const [optA, setOptA] = useState('');
    const [optB, setOptB] = useState('');
    const [optC, setOptC] = useState('');
    const [optD, setOptD] = useState('');
    const [correctOpt, setCorrectOpt] = useState('A');
    const [qMarks, setQMarks] = useState(1);

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        try {
            const [quizRes, sectionRes, questionRes] = await Promise.all([
                api.get(`/quiz/${id}`),
                api.get(`/section/${id}`),
                api.get(`/question/${id}`)
            ]);
            setQuiz(quizRes.data);
            setSections(sectionRes.data);
            setQuestions(questionRes.data);
            setLoading(false);
        } catch (err) {
            console.error('Failed to fetch data');
            setLoading(false);
        }
    };

    const handleCreateSection = async (e) => {
        e.preventDefault();
        try {
            await api.post('/section/create', { quizId: id, sectionName: newSectionName, marksPerQuestion: newSectionMarks });
            setNewSectionName('');
            setShowSectionForm(false);
            fetchData();
        } catch (err) {
            alert('Failed to create section');
        }
    };

    const handleCreateQuestion = async (e, sectionId) => {
        e.preventDefault();
        try {
            await api.post('/question/create', {
                quizId: id,
                sectionId,
                questionText: qText,
                optionA: optA,
                optionB: optB,
                optionC: optC,
                optionD: optD,
                correctOption: correctOpt,
                marks: qMarks
            });
            // Reset form
            setQText(''); setOptA(''); setOptB(''); setOptC(''); setOptD(''); setCorrectOpt('A'); setActiveSectionForQuestion(null);
            fetchData();
        } catch (err) {
            alert('Failed to create question');
        }
    };

    const deleteQuestion = async (qId) => {
        if (!window.confirm('Delete this question?')) return;
        try {
            await api.delete(`/question/${qId}`);
            fetchData();
        } catch (err) {
            alert('Failed to delete question');
        }
    };

    if (loading) return <div>Loading...</div>;
    if (!quiz) return <div>Quiz not found</div>;

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />
            <main className="max-w-5xl mx-auto px-6 py-8">
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">{quiz.title}</h1>
                        <p className="text-slate-500 mt-1">Duration: {quiz.duration} mins</p>
                    </div>
                    <Link to="/teacher" className="text-indigo-600 font-medium hover:underline">Back to Dashboard</Link>
                </div>

                {/* Sections List */}
                <div className="space-y-6">
                    {sections.map(section => (
                        <div key={section.section_id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                            <div className="bg-slate-100 px-6 py-4 flex justify-between items-center border-b border-slate-200">
                                <h2 className="text-lg font-bold text-slate-800">{section.section_name}</h2>
                                <button 
                                    onClick={() => setActiveSectionForQuestion(activeSectionForQuestion === section.section_id ? null : section.section_id)}
                                    className="text-sm bg-white border border-slate-300 px-3 py-1.5 rounded-md text-slate-700 hover:bg-slate-50 transition"
                                >
                                    + Add Question
                                </button>
                            </div>

                            <div className="p-6">
                                {/* Questions for this section */}
                                {questions.filter(q => q.section_id === section.section_id).length === 0 ? (
                                    <p className="text-slate-500 text-sm italic">No questions in this section yet.</p>
                                ) : (
                                    <div className="space-y-4">
                                        {questions.filter(q => q.section_id === section.section_id).map((q, index) => (
                                            <div key={q.q_id} className="border border-slate-200 rounded-lg p-4 relative group">
                                                <button onClick={() => deleteQuestion(q.q_id)} className="absolute top-4 right-4 text-slate-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                                <p className="font-semibold text-slate-800 pr-8">{index + 1}. {q.question_text}</p>
                                                <div className="grid grid-cols-2 gap-2 mt-3 text-sm">
                                                    <div className={`p-2 rounded ${q.correct_option === 'A' ? 'bg-green-100 border border-green-300' : 'bg-slate-50 border border-slate-200'}`}>A. {q.optionA}</div>
                                                    <div className={`p-2 rounded ${q.correct_option === 'B' ? 'bg-green-100 border border-green-300' : 'bg-slate-50 border border-slate-200'}`}>B. {q.optionB}</div>
                                                    <div className={`p-2 rounded ${q.correct_option === 'C' ? 'bg-green-100 border border-green-300' : 'bg-slate-50 border border-slate-200'}`}>C. {q.optionC}</div>
                                                    <div className={`p-2 rounded ${q.correct_option === 'D' ? 'bg-green-100 border border-green-300' : 'bg-slate-50 border border-slate-200'}`}>D. {q.optionD}</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Add Question Form */}
                                {activeSectionForQuestion === section.section_id && (
                                    <form onSubmit={(e) => handleCreateQuestion(e, section.section_id)} className="mt-6 border border-indigo-200 bg-indigo-50/30 rounded-lg p-5">
                                        <h4 className="font-semibold text-indigo-900 mb-4">New Question</h4>
                                        <div className="space-y-4">
                                            <input type="text" placeholder="Question Text" required value={qText} onChange={e => setQText(e.target.value)} className="w-full p-2.5 rounded border border-slate-300 outline-none focus:border-indigo-500" />
                                            <div className="grid grid-cols-2 gap-4">
                                                <input type="text" placeholder="Option A" required value={optA} onChange={e => setOptA(e.target.value)} className="w-full p-2.5 rounded border border-slate-300 outline-none focus:border-indigo-500" />
                                                <input type="text" placeholder="Option B" required value={optB} onChange={e => setOptB(e.target.value)} className="w-full p-2.5 rounded border border-slate-300 outline-none focus:border-indigo-500" />
                                                <input type="text" placeholder="Option C" required value={optC} onChange={e => setOptC(e.target.value)} className="w-full p-2.5 rounded border border-slate-300 outline-none focus:border-indigo-500" />
                                                <input type="text" placeholder="Option D" required value={optD} onChange={e => setOptD(e.target.value)} className="w-full p-2.5 rounded border border-slate-300 outline-none focus:border-indigo-500" />
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className="flex-1">
                                                    <label className="text-sm font-medium mr-2">Correct Option:</label>
                                                    <select value={correctOpt} onChange={e => setCorrectOpt(e.target.value)} className="p-2 border rounded border-slate-300 bg-white">
                                                        <option value="A">A</option>
                                                        <option value="B">B</option>
                                                        <option value="C">C</option>
                                                        <option value="D">D</option>
                                                    </select>
                                                </div>
                                                <div className="flex-1">
                                                    <label className="text-sm font-medium mr-2">Marks:</label>
                                                    <input type="number" min="1" value={qMarks} onChange={e => setQMarks(e.target.value)} className="p-2 border rounded border-slate-300 w-20" />
                                                </div>
                                            </div>
                                            <div className="flex justify-end gap-2 pt-2">
                                                <button type="button" onClick={() => setActiveSectionForQuestion(null)} className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded">Cancel</button>
                                                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">Save Question</button>
                                            </div>
                                        </div>
                                    </form>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Add Section Button/Form */}
                <div className="mt-8">
                    {!showSectionForm ? (
                        <button 
                            onClick={() => setShowSectionForm(true)}
                            className="w-full border-2 border-dashed border-slate-300 text-slate-500 py-4 rounded-xl font-medium hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/50 transition flex items-center justify-center gap-2"
                        >
                            <Plus className="w-5 h-5" /> Add New Section
                        </button>
                    ) : (
                        <form onSubmit={handleCreateSection} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                            <h3 className="font-bold text-slate-900 mb-4">Create Section</h3>
                            <div className="flex gap-4">
                                <input 
                                    type="text" 
                                    placeholder="Section Name (e.g. Logic)" 
                                    required 
                                    value={newSectionName} 
                                    onChange={e => setNewSectionName(e.target.value)}
                                    className="flex-1 p-3 border border-slate-300 rounded-lg outline-none focus:border-indigo-500"
                                />
                                <button type="button" onClick={() => setShowSectionForm(false)} className="px-6 py-3 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg font-medium transition">Cancel</button>
                                <button type="submit" className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition">Save Section</button>
                            </div>
                        </form>
                    )}
                </div>
            </main>
        </div>
    );
};

export default ManageQuiz;
