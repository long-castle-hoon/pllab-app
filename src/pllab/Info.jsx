// Info.jsx - 내 정보 수정 페이지 (전화번호, 학과, 이메일, 비밀번호 수정)
import { useState, useCallback, memo } from 'react';
import { usePLLab } from './PLLabContext';
import { useNavigate } from 'react-router-dom';
import { hashPassword, getRoleLabel } from './utils.jsx';
import { User, Save, Lock, Phone, Building, ArrowLeft, CheckCircle, Mail } from 'lucide-react';

// 입력 필드 컴포넌트
const InputField = memo(({ icon: Icon, label, type = 'text', value, onChange, disabled, placeholder }) => {
    return (
        <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {label}
            </label>
            <div className="relative">
                <Icon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type={type} value={value} onChange={onChange} disabled={disabled} placeholder={placeholder}
                    className={`w-full pl-12 pr-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 transition-colors 
                        ${ disabled 
                            ? 'bg-gray-100 dark:bg-slate-700 cursor-not-allowed' 
                            : 'bg-white dark:bg-slate-700'
                        }`}/>
            </div>
        </div>
    );
});

// 메인 내 정보 페이지
export default function Info() {
    const { user, updateUser } = usePLLab();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        phone: user?.phone || '',
        email: user?.email || '',
        department: user?.department || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    
    const [message, setMessage] = useState({ type: '', text: '' });
    const [isLoading, setIsLoading] = useState(false);
    
    const handleChange = useCallback((field) => (e) => {
        setFormData(prev => ({ ...prev, [field]: e.target.value }));
        setMessage({ type: '', text: '' });
    }, []);
    
    const handleSubmit = useCallback(async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage({ type: '', text: '' });
        
        try {
            const updates = {
                id: user.id,
                phone: formData.phone,
                email: formData.email,
                department: formData.department
            };
            
            // 비밀번호 변경이 있는 경우
            if (formData.newPassword) {
                // 현재 비밀번호 확인
                const hashedCurrent = await hashPassword(formData.currentPassword);
                if (hashedCurrent !== user.password) {
                    setMessage({ type: 'error', text: '현재 비밀번호가 일치하지 않습니다.' });
                    setIsLoading(false);
                    return;
                }
                
                // 새 비밀번호 확인
                if (formData.newPassword !== formData.confirmPassword) {
                    setMessage({ type: 'error', text: '새 비밀번호가 일치하지 않습니다.' });
                    setIsLoading(false);
                    return;
                }
                
                if (formData.newPassword.length < 4) {
                    setMessage({ type: 'error', text: '비밀번호는 4자 이상이어야 합니다.' });
                    setIsLoading(false);
                    return;
                }
                
                updates.password = await hashPassword(formData.newPassword);
            }
            
            await updateUser(updates);
            setMessage({ type: 'success', text: '정보가 성공적으로 수정되었습니다.' });
            
            // 비밀번호 필드 초기화
            setFormData(prev => ({
                ...prev,
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            }));
        } catch (error) {
            setMessage({ type: 'error', text: '오류가 발생했습니다. 다시 시도해주세요.' });
        } finally {
            setIsLoading(false);
        }
    }, [user, formData, updateUser]);
    
    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900">
                <p className="text-gray-500 dark:text-gray-400">로그인이 필요합니다.</p>
            </div>
        );
    }
    
    return (
        <div className="min-h-screen py-8 px-4 bg-gray-50 dark:bg-slate-900">
            <div className="max-w-2xl mx-auto">
                {/* 헤더 */}
                <div className="flex items-center gap-4 mb-8">
                    <button onClick={() => navigate(-1)}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
                        <ArrowLeft size={24} className="text-gray-600 dark:text-gray-400"/>
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                            <User className="text-blue-500" />
                            내 정보
                        </h1>
                        <p className="mt-2 text-gray-600 dark:text-gray-400">
                            개인 정보를 수정하세요
                        </p>
                    </div>
                </div>
                
                {/* 프로필 카드 */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg mb-6">
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-600 to-blue-500 flex items-center justify-center text-white font-bold text-2xl">
                            {user.name.charAt(0)}
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white">{user.name}</h2>
                            <p className="text-gray-500 dark:text-gray-400">{user.userid}</p>
                            <span className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-medium ${
                                user.role === 'admin' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                                user.role === 'professor' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' :
                                user.role === 'leader' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                                user.role === 'member' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400'
                            }`}>
                                {getRoleLabel(user.role)}
                            </span>
                        </div>
                    </div>
                </div>
                
                {/* 수정 불가 정보 */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        기본 정보 (수정 불가)
                    </h3>
                    <div className="grid gap-4">
                        <div className="flex justify-between py-3 border-b border-gray-100 dark:border-slate-700">
                            <span className="text-gray-500 dark:text-gray-400">이름</span>
                            <span className="text-gray-900 dark:text-white font-medium">{user.name}</span>
                        </div>
                        <div className="flex justify-between py-3 border-b border-gray-100 dark:border-slate-700">
                            <span className="text-gray-500 dark:text-gray-400">학번</span>
                            <span className="text-gray-900 dark:text-white font-medium">{user.studentId}</span>
                        </div>
                        <div className="flex justify-between py-3">
                            <span className="text-gray-500 dark:text-gray-400">아이디</span>
                            <span className="text-gray-900 dark:text-white font-medium">{user.userid}</span>
                        </div>
                    </div>
                </div>
                
                {/* 수정 폼 */}
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* 연락처 정보 */}
                    <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            연락처 정보
                        </h3>
                        <div className="grid gap-4">
                            <InputField icon={Phone} label="전화번호" type="tel" value={formData.phone}
                                onChange={handleChange('phone')} placeholder="010-0000-0000"/>
                            <InputField icon={Mail} label="이메일" type="email" value={formData.email}
                                onChange={handleChange('email')} placeholder="example@email.com"/>
                            <InputField icon={Building} label="학과" value={formData.department}
                                onChange={handleChange('department')} placeholder="컴퓨터공학전공"/>
                        </div>
                    </div>
                    
                    {/* 비밀번호 변경 */}
                    <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            비밀번호 변경
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                            비밀번호를 변경하지 않으려면 비워두세요.
                        </p>
                        <div className="grid gap-4">
                            <InputField icon={Lock} label="현재 비밀번호" type="password" value={formData.currentPassword}
                                onChange={handleChange('currentPassword')} placeholder="현재 비밀번호"/>
                            <InputField icon={Lock} label="새 비밀번호" type="password" value={formData.newPassword}
                                onChange={handleChange('newPassword')} placeholder="새 비밀번호 (4자 이상)"/>
                            <InputField icon={Lock} label="새 비밀번호 확인" type="password" value={formData.confirmPassword}
                                onChange={handleChange('confirmPassword')} placeholder="새 비밀번호 확인"/>
                        </div>
                    </div>
                    
                    {/* 메시지 */}
                    {message.text && (
                        <div className={`p-4 rounded-xl flex items-center gap-3 ${
                            message.type === 'success' 
                                ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                                : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                        }`}>
                            {message.type === 'success' && <CheckCircle size={20} />}
                            {message.text}
                        </div>
                    )}
                    
                    {/* 저장 버튼 */}
                    <button type="submit" disabled={isLoading}
                        className="w-full flex items-center justify-center gap-2 py-4 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 text-white font-medium shadow-lg 
                                    hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed">
                        <Save size={20}/>
                        {isLoading ? '저장 중...' : '변경사항 저장'}
                    </button>
                </form>
            </div>
        </div>
    );
}