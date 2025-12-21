// Join.jsx - 회원가입 페이지
import { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usePLLab } from './PLLabContext';
import { hashPassword } from './utils.jsx';
import { UserPlus, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';

export default function Join() {
    const { users, addUser } = usePLLab();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        studentId: '',
        phone: '',
        email: '',
        department: '',
        userid: '',
        password: '',
        confirmPassword: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    
    const handleChange = useCallback((e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setError('');
    }, []);
    
    const validateForm = useCallback(() => {
        const { name, studentId, phone, email, department, userid, password, confirmPassword } = formData;
        
        if (!name || !studentId || !phone || !email || !department || !userid || !password) {
            setError('모든 필드를 입력해주세요.');
            return false;
        }
        
        // 이메일 형식 검증
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setError('올바른 이메일 형식을 입력해주세요.');
            return false;
        }
        
        if (password !== confirmPassword) {
            setError('비밀번호가 일치하지 않습니다.');
            return false;
        }
        
        if (password.length < 4) {
            setError('비밀번호는 4자 이상이어야 합니다.');
            return false;
        }
        
        if (users.some(u => u.userid === userid)) {
            setError('이미 사용중인 아이디입니다.');
            return false;
        }
        
        if (users.some(u => u.studentId === studentId)) {
            setError('이미 등록된 학번입니다.');
            return false;
        }
        
        return true;
    }, [formData, users]);
    
    const handleSubmit = useCallback(async (e) => {
        e.preventDefault();
        setError('');
        if (!validateForm()) return;
        setLoading(true);
        
        try {
            const hashedPassword = await hashPassword(formData.password);
            const newUser = {
                id: Date.now().toString(),
                userid: formData.userid,
                password: hashedPassword,
                name: formData.name,
                studentId: formData.studentId,
                phone: formData.phone,
                email: formData.email,
                department: formData.department,
                role: 'guest',  // 가입 시 무조건 guest
                createdAt: new Date()
            };
            
            addUser(newUser);
            alert('회원가입이 완료되었습니다. 로그인해주세요.');
            navigate('/pllab/login');
        } catch (err) {
            setError('회원가입 중 오류가 발생했습니다.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [formData, validateForm, addUser, navigate]);
    
    const inputClass = "w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300";
    
    return (
        <div className="min-h-screen flex items-center justify-center py-12 px-4 bg-gray-50 dark:bg-slate-900">
            <div className="max-w-md w-full">
                {/* 헤더 */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-500 rounded-2xl mb-4 shadow-lg">
                        <UserPlus className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">회원가입</h1>
                    <p className="mt-2 text-gray-600 dark:text-gray-400">PL LAB에 가입하세요</p>
                </div>
                
                {/* 폼 */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* 에러 메시지 */}
                        {error && (
                            <div className="flex items-center gap-2 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400">
                                <AlertCircle size={20} />
                                <span>{error}</span>
                            </div>
                        )}
                        
                        {/* 이름 */}
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                이름 <span className="text-red-500">*</span>
                            </label>
                            <input type="text" id="name" name="name" value={formData.name}
                                onChange={handleChange} className={inputClass} placeholder="홍길동"/>
                        </div>
                        
                        {/* 학번 */}
                        <div>
                            <label htmlFor="studentId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                학번 <span className="text-red-500">*</span>
                            </label>
                            <input type="text" id="studentId" name="studentId" value={formData.studentId}
                                onChange={handleChange} className={inputClass} placeholder="20241234"/>
                        </div>
                        
                        {/* 전화번호 */}
                        <div>
                            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                전화번호 <span className="text-red-500">*</span>
                            </label>
                            <input type="tel" id="phone" name="phone" value={formData.phone}
                                onChange={handleChange} className={inputClass} placeholder="010-1234-5678"/>
                        </div>
                        
                        {/* 이메일 */}
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                이메일 <span className="text-red-500">*</span>
                            </label>
                            <input type="email" id="email" name="email" value={formData.email}
                                onChange={handleChange}className={inputClass} placeholder="example@daejin.ac.kr"/>
                        </div>
                        
                        {/* 학과 */}
                        <div>
                            <label htmlFor="department" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                학과 <span className="text-red-500">*</span>
                            </label>
                            <input type="text" id="department" name="department" value={formData.department}
                                onChange={handleChange} className={inputClass} placeholder="컴퓨터공학전공"/>
                        </div>
                        
                        {/* 아이디 */}
                        <div>
                            <label htmlFor="userid" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                아이디 <span className="text-red-500">*</span>
                            </label>
                            <input type="text" id="userid" name="userid" value={formData.userid}
                                onChange={handleChange} className={inputClass} placeholder="영문/숫자 조합"/>
                        </div>
                        
                        {/* 비밀번호 */}
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                비밀번호 <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <input type={showPassword ? 'text' : 'password'} id="password" name="password" value={formData.password}
                                    onChange={handleChange} className={`${inputClass} pr-12`} placeholder="4자 이상"/>
                                <button type="button" onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>
                        
                        {/* 비밀번호 확인 */}
                        <div>
                            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                비밀번호 확인 <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <input type={showPassword ? 'text' : 'password'} id="confirmPassword" name="confirmPassword" value={formData.confirmPassword}
                                        onChange={handleChange} className={`${inputClass} pr-12`} placeholder="비밀번호 재입력"/>
                                {formData.password && formData.confirmPassword && (
                                    <span className="absolute right-4 top-1/2 -translate-y-1/2">
                                        {formData.password === formData.confirmPassword ? (
                                            <CheckCircle size={20} className="text-green-500" />
                                        ) : (
                                            <AlertCircle size={20} className="text-red-500" />
                                        )}
                                    </span>
                                )}
                            </div>
                        </div>
                        
                        {/* 안내 메시지 */}
                        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                            <p className="text-sm text-blue-600 dark:text-blue-400">
                                가입 즉시 <strong>게스트</strong> 권한이 부여됩니다.<br />
                                연구실 멤버 승인은 관리자에게 문의하세요.
                            </p>
                        </div>
                        
                        {/* 가입 버튼 */}
                        <button type="submit" disabled={loading} className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 text-white font-medium shadow-lg 
                                                                            hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-50 
                                                                            disabled:cursor-not-allowed disabled:hover:translate-y-0">
                            {loading ? '가입 중...' : '회원가입'}
                        </button>
                    </form>
                    
                    {/* 로그인 링크 */}
                    <div className="mt-6 text-center">
                        <p className="text-gray-600 dark:text-gray-400">
                            이미 계정이 있으신가요?{' '}
                            <Link to="/pllab/login" className="text-blue-600 dark:text-blue-400 font-medium hover:underline">
                                로그인
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}