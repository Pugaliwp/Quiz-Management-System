import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

const Home = () => {
    return (
        <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1 flex flex-col items-center justify-center p-6 bg-gradient-to-br from-indigo-50 to-blue-100">
                <div className="max-w-2xl text-center space-y-8">
                    <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight">
                        Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-500">ONLINE QUIZ SYSTEM</span>
                    </h1>
                    <p className="text-xl text-slate-600">
                        The ultimate platform for teachers to create engaging quizzes and students to test their knowledge.
                    </p>
                    <div className="flex gap-4 justify-center pt-4">
                        <Link to="/register" className="px-8 py-3 bg-indigo-600 text-white rounded-lg font-semibold shadow-lg hover:bg-indigo-700 hover:-translate-y-0.5 transition-all">
                            Get Started
                        </Link>
                        <Link to="/login" className="px-8 py-3 bg-white text-indigo-600 rounded-lg font-semibold shadow hover:shadow-md transition-all">
                            Login
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Home;
