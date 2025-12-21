// ErrorToast.jsx - 전역 에러 토스트 컴포넌트 (에러 발생시 사용자에게 알림)
import { memo, useEffect, useState } from 'react';
import { usePLLab } from '../PLLabContext';
import { X, AlertTriangle, CheckCircle, Info } from 'lucide-react';

// 토스트 컴포넌트
const Toast = memo(({ message, type = 'error', onClose }) => {
    const [isVisible, setIsVisible] = useState(true);
    useEffect(() => {
        const timer = setTimeout(() => {
            setIsVisible(false);
            setTimeout(onClose, 300);
        }, 5000);
        return () => clearTimeout(timer);
    }, [onClose]);
    
    const typeStyles = {
        error: 'bg-red-600 text-white',
        success: 'bg-green-600 text-white',
        warning: 'bg-yellow-500 text-white',
        info: 'bg-blue-600 text-white'
    };
    
    const icons = {
        error: <AlertTriangle size={20}/>,
        success: <CheckCircle size={20}/>,
        warning: <AlertTriangle size={20}/>,
        info: <Info size={20}/>
    };
    
    return (
        <div className={`
                ${typeStyles[type]} 
                ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}
                transition-all duration-300 ease-in-out
                flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg min-w-[300px] max-w-md
            `}>
            {icons[type]}
            <span className="flex-1 text-sm font-medium">{message}</span>
            <button onClick={() => { setIsVisible(false); setTimeout(onClose, 300); }}
                className="p-1 hover:bg-white/20 rounded-lg transition-colors">
                <X size={16}/>
            </button>
        </div>
    );
});

// 에러 토스트 컨테이너
const ErrorToast = memo(() => {
    const { error, clearError } = usePLLab();
    if (!error) return null;
    
    return (
        <div className="fixed bottom-6 right-6 z-50">
            <Toast 
                message={`${error.context}: ${error.message}`}
                type="error"
                onClose={clearError}/>
        </div>
    );
});

// 토스트 알림 훅 (개별 사용)
export function useToast() {
    const [toasts, setToasts] = useState([]);
    const showToast = (message, type = 'info') => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type }]);
    };
    
    const removeToast = (id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    };
    
    const ToastContainer = memo(() => {
        return (
            <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
                {toasts.map(toast => (
                    <Toast 
                        key={toast.id}
                        message={toast.message}
                        type={toast.type}
                        onClose={() => removeToast(toast.id)}/>
                ))}
            </div>
        );
    });
    return { showToast, ToastContainer };
}

export { Toast };
export default ErrorToast;