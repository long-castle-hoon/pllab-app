// ErrorBoundary.jsx - 에러 경계 컴포넌트 (React 컴포넌트 에러를 사용자에게 알림)
import { Component } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

// 에러 경계 클래스 컴포넌트
class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }
    
    static getDerivedStateFromError(error) {
        // 에러 발생 시 상태 업데이트
        return { hasError: true };
    }
    
    componentDidCatch(error, errorInfo) {
        // 에러 로깅
        console.error('[에러] ErrorBoundary caught an error:', error);
        console.error('Component stack:', errorInfo.componentStack);
        this.setState({ error, errorInfo });
    }
    
    handleRetry = () => {
        this.setState({ hasError: false, error: null, errorInfo: null });
    };
    
    render() {
        if (this.state.hasError) {
            // 커스텀 폴백 UI가 제공된 경우 사용
            if (this.props.fallback) {
                return this.props.fallback;
            }
            
            // 기본 에러 UI
            return (
                <div className="min-h-[400px] flex items-center justify-center p-6">
                    <div className="text-center max-w-md">
                        <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full 
                                        flex items-center justify-center mx-auto mb-4">
                            <AlertTriangle className="w-8 h-8 text-red-600 dark:text-red-400"/>
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                            오류가 발생했습니다
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400 mb-6">
                            {this.props.message || '예상치 못한 오류가 발생했습니다. 다시 시도해주세요.'}
                        </p>
                        
                        {/* 개발 모드에서만 에러 상세 표시 */}
                        {import.meta.env.DEV && this.state.error && (
                            <details className="text-left mb-6 p-4 bg-gray-100 dark:bg-slate-700 rounded-lg">
                                <summary className="cursor-pointer text-sm font-medium text-gray-700 dark:text-gray-300">
                                    에러 상세 정보 보기
                                </summary>
                                <pre className="mt-2 text-xs text-red-600 dark:text-red-400 whitespace-pre-wrap overflow-auto">
                                    {this.state.error.toString()}
                                </pre>
                                {this.state.errorInfo && (
                                    <pre className="mt-2 text-xs text-gray-500 dark:text-gray-400 whitespace-pre-wrap 
                                                    overflow-auto max-h-40">
                                        {this.state.errorInfo.componentStack}
                                    </pre>
                                )}
                            </details>
                        )}
                        
                        <button onClick={this.handleRetry}
                            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 
                                        text-white font-medium rounded-xl transition-colors">
                            <RefreshCw size={18}/>
                            다시 시도
                        </button>
                    </div>
                </div>
            );
        }
        return this.props.children;
    }
}

export default ErrorBoundary;