import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogOut, BookOpen, BarChart3 } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);

    return (
        <nav className="bg-white shadow-sm border-b px-6 py-4 flex justify-between items-center">
            <Link to="/" className="text-xl font-bold text-indigo-600 flex items-center gap-2">
                <BookOpen className="w-6 h-6" />
                ONLINE QUIZ SYSTEM
            </Link>
            
            <div className="flex items-center gap-4">
                {user ? (
                    <>
                        <span className="text-gray-600">Welcome, {user.name} ({user.role})</span>
                        <Link 
                            to={user.role === 'teacher' ? '/teacher' : '/student'} 
                            className="text-indigo-600 font-medium hover:underline"
                        >
                            Dashboard
                        </Link>
                        {user.role === 'teacher' && (
                            <Link to="/teacher/results" className="text-indigo-600 font-medium hover:underline flex items-center gap-1">
                                <BarChart3 className="w-4 h-4" /> Results
                            </Link>
                        )}
                        <button 
                            onClick={logout}
                            className="flex items-center gap-2 text-red-600 hover:bg-red-50 px-3 py-2 rounded-md transition"
                        >
                            <LogOut className="w-4 h-4" />
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="text-gray-600 hover:text-indigo-600 font-medium">Login</Link>
                        <Link to="/register" className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition">Register</Link>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
