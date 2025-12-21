// LoadingSpinner.jsx - 공통 로딩 스피너 컴포넌트
import { memo } from 'react';

// 로딩 스피너 (전체 화면)
const LoadingSpinner = memo(({ message = '로딩 중...' }) => {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900">
            <div className="text-center">
                <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full 
                                animate-spin mx-auto mb-4">
                </div>
                <p className="text-gray-600 dark:text-gray-400">{message}</p>
            </div>
        </div>
    );
});

// 인라인 로딩 스피너
const InlineSpinner = memo(({ size = 'md', message = '' }) => {
    const sizeClasses = {
        sm: 'w-4 h-4 border-2',
        md: 'w-8 h-8 border-3',
        lg: 'w-12 h-12 border-4'
    };
    
    return (
        <div className="flex items-center justify-center gap-3 py-4">
            <div className={`${sizeClasses[size]} border-blue-500 border-t-transparent rounded-full animate-spin`}></div>
            {message && <span className="text-gray-500 dark:text-gray-400 text-sm">{message}</span>}
        </div>
    );
});

// 스켈레톤 로더 (카드용)
const SkeletonCard = memo(() => {
    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg animate-pulse">
            <div className="flex justify-between items-start mb-3">
                <div className="h-6 bg-gray-200 dark:bg-slate-700 rounded-full w-20"></div>
                <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-16"></div>
            </div>
            <div className="h-5 bg-gray-200 dark:bg-slate-700 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-full mb-1"></div>
            <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-2/3 mb-4"></div>
            <div className="flex justify-between items-center">
                <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-20"></div>
                <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-10"></div>
            </div>
        </div>
    );
});

// 스켈레톤 로더 (테이블 행용)
const SkeletonTableRow = memo(({ columns = 5 }) => {
    return (
        <tr className="border-b border-gray-100 dark:border-slate-700/50 animate-pulse">
            {Array.from({ length: columns }).map((_, i) => (
                <td key={i} className="py-3 px-4">
                    <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-full"></div>
                </td>
            ))}
        </tr>
    );
});

// 스켈레톤 로더 (리스트용)
const SkeletonList = memo(({ count = 3, type = 'card' }) => {
    if (type === 'card') {
        return (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: count }).map((_, i) => (
                    <SkeletonCard key={i} />
                ))}
            </div>
        );
    }
    
    return (
        <div className="space-y-3">
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="bg-white dark:bg-slate-800 rounded-xl p-4 animate-pulse">
                    <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 dark:bg-slate-700 rounded w-1/2"></div>
                </div>
            ))}
        </div>
    );
});

export { LoadingSpinner, InlineSpinner, SkeletonCard, SkeletonTableRow, SkeletonList };
export default LoadingSpinner;