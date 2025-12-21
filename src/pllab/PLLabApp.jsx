// PLLabApp.jsx - 메인 라우팅 컴포넌트
import { Suspense, lazy, memo, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { PLLabProvider, usePLLab } from './PLLabContext';
import { ErrorBoundary, ErrorToast, LoadingSpinner } from './components';

// 페이지 이동 시 스크롤 맨 위로 이동
function ScrollToTop() {
    const { pathname } = useLocation();
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);
    return null;
}

// Lazy loading으로 컴포넌트 불러오기
const Main = lazy(() => import('./Main'));
const Home = lazy(() => import('./Home'));
const Login = lazy(() => import('./Login'));
const Join = lazy(() => import('./Join'));
const Attendance = lazy(() => import('./Attendance'));
const Seminar = lazy(() => import('./Seminar'));
const Equipment = lazy(() => import('./Equipment'));
const Board = lazy(() => import('./Board'));
const Project = lazy(() => import('./Project'));
const ProjectHistory = lazy(() => import('./ProjectHistory'));
const MemberManagement = lazy(() => import('./MemberManagement'));
const Intro = lazy(() => import('./Intro'));
const Info = lazy(() => import('./Info'));

// 보호된 라우트 컴포넌트
const ProtectedRoute = memo(({ children, requireAuth = true, requiredRoles = [] }) => {
    const { user, isLoading } = usePLLab();
    
    if (isLoading) {
        return <LoadingSpinner />;
    }
    
    // 인증 필요한 페이지에 로그인 안한 경우
    if (requireAuth && !user) {
        return <Navigate to="/pllab/login" replace />;
    }
    
    // 로그인한 상태에서 로그인/회원가입 페이지 접근
    if (!requireAuth && user) {
        return <Navigate to="/pllab" replace />;
    }
    
    // 역할 권한 체크
    if (requiredRoles.length > 0 && user && !requiredRoles.includes(user.role)) {
        return <Navigate to="/pllab" replace />;
    }
    
    return children;
});

// 메인 앱 라우터
function AppRouter() {
    return (
        <Suspense fallback={<LoadingSpinner />}>
            <Routes>
                <Route path="/pllab" element={<Main />}>
                    <Route index element={<Home />} />
                    
                    {/* 인증 페이지 */}
                    <Route path="login" element={<ProtectedRoute requireAuth={false}><Login /></ProtectedRoute>} />
                    <Route path="join" element={<ProtectedRoute requireAuth={false}><Join /></ProtectedRoute>} />
                    
                    {/* 로그인 필수 페이지 */}
                    <Route path="attendance" element={<ProtectedRoute><Attendance /></ProtectedRoute>} />
                    <Route path="seminar" element={<ProtectedRoute><Seminar /></ProtectedRoute>} />
                    
                    {/* 비로그인도 열람 가능한 페이지 */}
                    <Route path="equipment" element={<Equipment />} />
                    <Route path="board" element={<Board />} />
                    <Route path="project" element={<Project />} />
                    <Route path="project-history" element={<ProjectHistory />} />
                    <Route path="member" element={<MemberManagement />} />
                    <Route path="professor" element={<Intro />} />
                    <Route path="info" element={<ProtectedRoute><Info /></ProtectedRoute>} />
                    
                    <Route path="*" element={<Navigate to="/pllab" replace />} />
                </Route>
                
                <Route path="/" element={<Navigate to="/pllab" replace />} />
                <Route path="*" element={<Navigate to="/pllab" replace />} />
            </Routes>
        </Suspense>
    );
}

// 앱 최상위 컴포넌트
export default function PLLabApp() {
    return (
        <BrowserRouter>
            <PLLabProvider>
                <ErrorBoundary message="앱에서 문제가 발생했습니다. 페이지를 새로고침해주세요.">
                    <ScrollToTop />
                    <AppRouter />
                    <ErrorToast />
                </ErrorBoundary>
            </PLLabProvider>
        </BrowserRouter>
    );
}