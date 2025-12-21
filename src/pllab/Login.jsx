// Login.jsx - 로그인 페이지
import { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usePLLab } from './PLLabContext';
import { hashPassword } from './utils.jsx';
import { LogIn, Eye, EyeOff, AlertCircle } from 'lucide-react';

export default function Login() {
    const { users, login } = usePLLab();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        userid: '',
        password: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const handleChange = useCallback((e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setError('');
    }, []);
    
    const handleSubmit = useCallback(async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        
        try {
            const { userid, password } = formData;
            
            if (!userid || !password) {
                setError('아이디와 비밀번호를 입력해주세요.');
                setLoading(false);
                return;
            }
            
            // 비밀번호 해싱
            const hashedPassword = await hashPassword(password);
            
            // 사용자 찾기
            const user = users.find(u => u.userid === userid && u.password === hashedPassword);
            
            if (user) {
                login(user);
                navigate('/');
            } else {
                setError('아이디 또는 비밀번호가 일치하지 않습니다.');
            }
        } catch (err) {
            setError('로그인 중 오류가 발생했습니다.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [formData, users, login, navigate]);
    
    return (
        <div className="min-h-screen flex items-center justify-center py-12 px-4 bg-gray-50 dark:bg-slate-900">
            <div className="max-w-md w-full">
                {/* 헤더 */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-500 rounded-2xl mb-4 shadow-lg">
                        <LogIn className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">로그인</h1>
                    <p className="mt-2 text-gray-600 dark:text-gray-400">PL LAB 관리 시스템에 오신 것을 환영합니다</p>
                </div>
                
                {/* 폼 */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* 에러 메시지 */}
                        {error && (
                            <div className="flex items-center gap-2 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400">
                                <AlertCircle size={20} />
                                <span>{error}</span>
                            </div>
                        )}
                        
                        {/* 아이디 */}
                        <div>
                            <label htmlFor="userid" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                아이디
                            </label>
                            <input type="text" id="userid" name="userid" value={formData.userid} onChange={handleChange}
                                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 
                                            text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                                placeholder="아이디를 입력하세요"/>
                        </div>
                        
                        {/* 비밀번호 */}
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                비밀번호
                            </label>
                            <div className="relative">
                                <input type={showPassword ? 'text' : 'password'} id="password" name="password" value={formData.password} onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white 
                                                focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 pr-12"
                                    placeholder="비밀번호를 입력하세요"/>
                                <button type="button" onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>
                        
                        {/* 로그인 버튼 */}
                        <button type="submit" disabled={loading}
                            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 
                                        disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0">
                            {loading ? '로그인 중...' : '로그인'}
                        </button>
                    </form>
                    
                    {/* 회원가입 링크 */}
                    <div className="mt-6 text-center">
                        <p className="text-gray-600 dark:text-gray-400">
                            계정이 없으신가요?{' '}
                            <Link to="/pllab/join" className="text-blue-600 dark:text-blue-400 font-medium hover:underline">
                                회원가입
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}