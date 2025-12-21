// Main.jsx - 레이아웃 컴포넌트
import { memo, useCallback, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { usePLLab } from './PLLabContext';
import { canAccessPage } from './utils.jsx';
import { Home, LogIn, UserPlus, LogOut, User, Moon, Sun,
        Clock, Calendar, Monitor, MessageSquare, FolderKanban, Users,
        Menu, X, Github, Mail, MapPin, Phone, Info } from 'lucide-react';
import PLLabLogo from './images/PLLabLogo.png';

// 네비게이션 바 컴포넌트
const Navbar = memo(() => {
    const { user, isAuthenticated, darkMode, toggleDarkMode, logout } = usePLLab();
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    
    const handleLogout = useCallback(() => {
        logout();
        navigate('/pllab');
        setMobileMenuOpen(false);
    }, [logout, navigate]);
    
    const role = user?.role || null;
    
    // 현재 페이지 여부 체크
    const isCurrentPage = (path) => location.pathname === path;
    const isHomePage = location.pathname === '/pllab' || location.pathname === '/pllab/';
    
    // 네비게이션 링크 스타일
    const navLinkClass = (path) => {
        const isActive = isCurrentPage(path);
        return `relative px-4 py-2 text-gray-700 dark:text-gray-200 font-medium transition-colors duration-200 hover:text-blue-600 dark:hover:text-blue-400 
        ${
            isActive && !isHomePage ? 'after:content-[""] after:absolute after:left-1/2 after:-translate-x-1/2 after:bottom-0 after:w-3/5 after:h-0.5 after:bg-blue-500 after:opacity-50 after:rounded-full' : ''
        }`;
    };
    
    // 메뉴 아이템
    const menuItems = [
        { path: '/pllab', label: '메인', icon: Home, page: null },
        { path: '/pllab/professor', label: '소개', icon: Info, page: null },
        { path: '/pllab/attendance', label: '출석', icon: Clock, page: 'attendance' },
        { path: '/pllab/seminar', label: '세미나', icon: Calendar, page: 'seminar' },
        { path: '/pllab/equipment', label: '장비', icon: Monitor, page: 'equipment' },
        { path: '/pllab/board', label: '게시판', icon: MessageSquare, page: 'board' },
        { path: '/pllab/project', label: '프로젝트', icon: FolderKanban, page: 'project' },
        { path: '/pllab/member', label: '멤버', icon: Users, page: 'memberManagement' },
    ];
    
    // 접근 가능한 메뉴 필터링
    const accessibleMenus = menuItems.filter(item => 
        item.page === null || canAccessPage(role, item.page)
    );
    
    return (
        <nav className="sticky top-0 z-50 bg-white dark:bg-slate-900 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
                {/* 왼쪽: 로고 */}
                <Link to="/pllab" className="flex items-center" onClick={() => setMobileMenuOpen(false)}>
                    <img src={PLLabLogo} alt="PL LAB Logo" className="h-10 w-auto"/>
                </Link>
                
                {/* 중앙: 네비게이션 메뉴 (데스크톱) */}
                <div className="hidden lg:flex items-center justify-center gap-8">
                    {accessibleMenus.map((item) => (
                        <NavLink key={item.path} to={item.path} end={item.path === '/pllab'} className={navLinkClass(item.path)}>
                            {item.label}
                        </NavLink>
                    ))}
                </div>
                
                {/* 오른쪽: 다크모드 + 로그인 */}
                <div className="flex items-center gap-4">
                    {/* 다크모드 토글 */}
                    <div className="hidden sm:flex items-center font-bold text-sm">
                        <button onClick={() => darkMode && toggleDarkMode()}
                            className={`transition-opacity ${!darkMode ? 'text-gray-900 dark:text-white opacity-100' : 'text-gray-500 dark:text-gray-400 opacity-40'}`}>
                            Light
                        </button>
                        <span className="mx-1 text-gray-400">|</span>
                        <button onClick={() => !darkMode && toggleDarkMode()}
                            className={`transition-opacity 
                            ${
                                darkMode ? 'text-gray-900 dark:text-white opacity-100' : 'text-gray-500 dark:text-gray-400 opacity-40'
                            }`}>
                            Dark
                        </button>
                    </div>
                    
                    {/* 모바일 다크모드 */}
                    <button onClick={toggleDarkMode} className="sm:hidden p-2 text-gray-600 dark:text-gray-300 hover:text-blue-600">
                        {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                    </button>
                    
                    {/* 로그인/로그아웃 */}
                    {isAuthenticated ? (
                        <div className="hidden md:flex items-center gap-3">
                            <NavLink to="/pllab/info" className="flex items-center gap-2 text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                                <User size={18}/>
                                <span className="font-medium">{user?.name}</span>
                            </NavLink>
                            <button onClick={handleLogout} className="flex items-center gap-1 text-gray-500 dark:text-gray-400 hover:text-red-500 transition-colors">
                                <LogOut size={18}/>
                            </button>
                        </div>
                    ) : (
                        <div className="hidden md:flex items-center gap-2">
                            <NavLink to="/pllab/login" className="px-4 py-2 text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors">
                                로그인
                            </NavLink>
                            <NavLink to="/pllab/join" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors">
                                회원가입
                            </NavLink>
                        </div>
                    )}
                    
                    {/* 햄버거 메뉴 버튼 (모바일) */}
                    <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="lg:hidden p-2 text-gray-600 dark:text-gray-300 hover:text-blue-600 transition-colors z-50">
                        <div className="relative w-6 h-5">
                            <span className={`absolute left-0 w-full h-0.5 bg-current rounded transition-all duration-300 
                                ${mobileMenuOpen ? 'top-2 rotate-45' : 'top-0'}`}></span>
                            <span className={`absolute left-0 top-2 w-full h-0.5 bg-current rounded transition-all duration-300 
                                ${mobileMenuOpen ? 'opacity-0' : 'opacity-100'}`}></span>
                            <span className={`absolute left-0 w-full h-0.5 bg-current rounded transition-all duration-300 
                                ${mobileMenuOpen ? 'top-2 -rotate-45' : 'top-4'}`}></span>
                        </div>
                    </button>
                </div>
            </div>
            
            {/* 모바일 드롭다운 메뉴 */}
            <div className={`lg:hidden absolute top-16 left-0 w-full bg-white dark:bg-slate-900 shadow-lg transition-all duration-300 ${mobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}>
                <div className="flex flex-col items-center py-4">
                    {accessibleMenus.map((item) => (
                        <NavLink key={item.path} to={item.path} end={item.path === '/pllab'} onClick={() => setMobileMenuOpen(false)}
                            className="w-full text-center py-3 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-blue-600 transition-colors">
                            {item.label}
                        </NavLink>
                    ))}
                    
                    {/* 모바일 로그인/로그아웃 */}
                    <div className="w-full border-t border-gray-200 dark:border-slate-700 mt-2 pt-2">
                        {isAuthenticated ? (
                            <>
                                <NavLink to="/pllab/info" onClick={() => setMobileMenuOpen(false)}
                                    className="w-full text-center py-3 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800 block">
                                    내 정보 ({user?.name})
                                </NavLink>
                                <button onClick={handleLogout}
                                    className="w-full text-center py-3 text-red-500 hover:bg-gray-100 dark:hover:bg-slate-800">
                                    로그아웃
                                </button>
                            </>
                        ) : (
                            <>
                                <NavLink to="/pllab/login" onClick={() => setMobileMenuOpen(false)}
                                    className="w-full text-center py-3 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800 block">
                                    로그인
                                </NavLink>
                                <NavLink to="/pllab/join" onClick={() => setMobileMenuOpen(false)}
                                    className="w-full text-center py-3 text-blue-600 hover:bg-gray-100 dark:hover:bg-slate-800 block font-medium">
                                    회원가입
                                </NavLink>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
});

// footer 컴포넌트
const Footer = memo(() => {
    return (
        <footer className="bg-slate-800 dark:bg-slate-950 text-slate-200 mt-auto">
            <div className="max-w-7xl mx-auto px-4 py-8">
                <div className="flex flex-wrap justify-between gap-8">
                    {/* 바로가기 링크 */}
                    <div className="min-w-[180px]">
                        <h4 className="text-lg font-semibold text-white mb-4 relative inline-block after:content-[''] after:absolute after:-bottom-1 after:left-0 after:w-8 after:h-0.5 after:bg-gradient-to-r after:from-blue-500 after:to-blue-400 after:rounded">
                            바로가기
                        </h4>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link to="/pllab/board" className="text-slate-400 hover:text-blue-400 transition-colors">
                                    게시판
                                </Link>
                            </li>
                            <li>
                                <Link to="/pllab/project" className="text-slate-400 hover:text-blue-400 transition-colors">
                                    프로젝트
                                </Link>
                            </li>
                            <li>
                                <Link to="/pllab/equipment" className="text-slate-400 hover:text-blue-400 transition-colors">
                                    장비 관리
                                </Link>
                            </li>
                        </ul>
                    </div>
                    
                    {/* 구성원 링크 */}
                    <div className="min-w-[180px]">
                        <h4 className="text-lg font-semibold text-white mb-4 relative inline-block after:content-[''] after:absolute after:-bottom-1 after:left-0 after:w-8 after:h-0.5 after:bg-gradient-to-r after:from-blue-500 after:to-blue-400 after:rounded">
                            구성원 전용
                        </h4>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link to="/pllab/attendance" className="text-slate-400 hover:text-blue-400 transition-colors">
                                    출석 관리
                                </Link>
                            </li>
                            <li>
                                <Link to="/pllab/seminar" className="text-slate-400 hover:text-blue-400 transition-colors">
                                    세미나
                                </Link>
                            </li>
                            <li>
                                <Link to="/pllab/member" className="text-slate-400 hover:text-blue-400 transition-colors">
                                    멤버 관리
                                </Link>
                            </li>
                        </ul>
                    </div>
                    
                    {/* 연구실 정보 */}
                    <div className="min-w-[200px]">
                        <h4 className="text-lg font-semibold text-white mb-4 relative inline-block after:content-[''] after:absolute after:-bottom-1 after:left-0 after:w-8 after:h-0.5 after:bg-gradient-to-r after:from-blue-500 after:to-blue-400 after:rounded">
                            연구실 정보
                        </h4>
                        <ul className="space-y-2 text-sm text-slate-400">
                            <li className="flex items-center gap-2">
                                <MapPin size={16} className="text-blue-400" />
                                <span>공다B 409-PL랩</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <Mail size={16} className="text-blue-400" />
                                <a href="mailto:pllab1004@gmail.com" className="hover:text-blue-400 transition-colors">
                                    pllab1004@gmail.com
                                </a>
                            </li>
                            <li className="flex items-center gap-2">
                                <Phone size={16} className="text-blue-400" />
                                <span>031-539-1960</span>
                            </li>
                        </ul>
                    </div>
                    
                    {/* 로고 및 깃허브 */}
                    <div className="flex flex-col items-center justify-center min-w-[180px]">
                        <div className="flex items-center gap-3 mb-2">
                            <img src={PLLabLogo} alt="PL LAB Logo" className="h-10 w-auto"/>
                            <a href="https://github.com/long-castle-hoon" target="_blank" rel="noopener noreferrer"
                                className="w-9 h-9 flex items-center justify-center rounded-full bg-slate-700 hover:bg-slate-600 text-slate-300 
                                            hover:text-white transition-all duration-200">
                                <Github size={18}/>
                            </a>
                        </div>
                        <p className="text-xs text-slate-500 text-center">
                            © PL LAB , Daejin University
                        </p>
                    </div>
                </div>
            </div>
        </footer>
    );
});

// 메인 레이아웃
export default function Main() {
    return (
        <div className="min-h-screen flex flex-col bg-white dark:bg-slate-900 transition-colors duration-300">
            <Navbar />
            <main className="flex-1">
                <Outlet />
            </main>
            <Footer />
        </div>
    );
}