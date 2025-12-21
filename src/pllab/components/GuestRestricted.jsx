// GuestRestricted.jsx - 게스트 접근 제한 컴포넌트
import { memo } from 'react';
import { Lock } from 'lucide-react';

const GuestRestricted = memo(() => {
    return (
        <div className="min-h-screen py-8 px-4 bg-gray-50 dark:bg-slate-900 flex items-center justify-center">
            <div className="max-w-md w-full bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-lg text-center">
                <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center 
                                justify-center mx-auto mb-6">
                    <Lock className="w-10 h-10 text-blue-600 dark:text-blue-400"/>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                    구성원 전용 페이지
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                    저희 PL LAB 가족이 되시면 사용할 수 있습니다.
                </p>
                <div className="flex flex-col gap-3">
                    <a href="/pllab" className="px-6 py-3 border border-gray-300 dark:border-slate-600 text-gray-700 
                                                dark:text-gray-300 rounded-lg font-medium hover:bg-gray-50 
                                                dark:hover:bg-slate-700 transition-colors">
                        메인으로 돌아가기
                    </a>
                </div>
            </div>
        </div>
    );
});

export default GuestRestricted;