// Home.jsx - 메인 페이지
import { useState, useEffect, memo, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { usePLLab } from './PLLabContext';
import axios from 'axios';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Cloud, CloudRain, Sun, Wind, Droplets, Snowflake,
        Clock, Calendar, Monitor, MessageSquare, FolderKanban, Users,
        ArrowRight, Code, Server, Shield, Laptop, FlaskConical, TrendingUp } from 'lucide-react';
import PLLabLogo from './images/PLLabLogo.png';

// 날씨 컴포넌트
const WeatherWidget = memo(() => {
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
    
    useEffect(() => {
        const fetchWeather = async () => {
            try {
                setLoading(true);
                const response = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
                    params: { lat: 37.8947, lon: 127.2003, appid: API_KEY, units: 'metric', lang: 'kr' }
                });
                setWeather(response.data);
            } catch (err) {
                setError('날씨 정보를 불러올 수 없습니다');
                console.error('Weather fetch error:', err);
            } finally {
                setLoading(false);
            }
        };
        
        fetchWeather();
    }, []);
    
    const getWeatherIcon = (main) => {
        if (!main) return <Cloud className="w-8 h-8 text-gray-400"/>;
        switch (main.toLowerCase()) {
            case 'clear':
                return <Sun className="w-8 h-8 text-yellow-400"/>;
            case 'rain':
            case 'drizzle':
                return <CloudRain className="w-8 h-8 text-blue-400"/>;
            case 'clouds':
                return <Cloud className="w-8 h-8 text-gray-400"/>;
            case 'snow':
                return <Snowflake className="w-8 h-8 text-sky-300"/>;
            default:
                return <Cloud className="w-8 h-8 text-gray-400"/>;
        }
    };
    
    if (loading) {
        return (
            <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400">
                <div className="w-8 h-8 bg-gray-200 dark:bg-slate-700 rounded-full animate-pulse"></div>
                <span>날씨 로딩중...</span>
            </div>
        );
    }
    
    if (error) {
        return <div className="text-gray-500 dark:text-gray-400 text-sm">{error}</div>;
    }
    
    return (
        <div className="flex items-center gap-4 text-gray-700 dark:text-gray-300">
            {getWeatherIcon(weather?.weather?.[0]?.main)}
            <div>
                <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold">{Math.round(weather?.main?.temp)}°C</span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">포천</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                    <span>{weather?.weather?.[0]?.description}</span>
                    <span className="flex items-center gap-1"><Droplets size={12} />{weather?.main?.humidity}%</span>
                    <span className="flex items-center gap-1"><Wind size={12} />{weather?.wind?.speed}m/s</span>
                </div>
            </div>
        </div>
    );
});

// 프로젝트 진행 차트 컴포넌트
const ProjectChart = memo(() => {
    const { projects } = usePLLab();
    
    // 완료된 프로젝트와 진행중인 프로젝트 분류
    const completedProjects = useMemo(() => 
        projects.filter(p => p.status === 'completed'),
        [projects]
    );
    
    const inProgressProjects = useMemo(() => 
        projects.filter(p => p.status === 'in-progress' || p.status === 'planning' || p.status === 'paused'),
        [projects]
    );
    
    // 파이 차트 데이터
    const chartData = useMemo(() => {
        const completed = completedProjects.length;
        const inProgress = inProgressProjects.length;
        if (completed === 0 && inProgress === 0) return [];
        return [
            { name: '완료', value: completed, color: '#10B981' },
            { name: '진행중', value: inProgress, color: '#3B82F6' }
        ];
    }, [completedProjects, inProgressProjects]);
    
    if (projects.length === 0) {
        return null;
    }
    
    return (
        <div className="flex items-center gap-4">
            <div className="relative w-16 h-16">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie data={chartData} cx="50%" cy="50%" innerRadius={20} outerRadius={30}
                            dataKey="value" startAngle={90} endAngle={-270}>
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color}/>
                            ))}
                        </Pie>
                    </PieChart>
                </ResponsiveContainer>
                <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-gray-700 dark:text-gray-300">
                    {projects.length}
                </span>
            </div>
            <div className="text-gray-700 dark:text-gray-300">
                <p className="font-medium">프로젝트 현황</p>
                <div className="flex gap-3 text-sm">
                    <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                        완료 {completedProjects.length}
                    </span>
                    <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                        진행 {inProgressProjects.length}
                    </span>
                </div>
            </div>
        </div>
    );
});

// 피처 카드 컴포넌트
const FeatureCard = memo(({ icon: Icon, title, description, linkTo, linkText, delay }) => {
    return (
        <div className="group bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            style={{ animationDelay: `${delay}ms` }}>
            {/* 이미지 영역 */}
            <div className="h-48 bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                <Icon className="w-20 h-20 text-white/80 group-hover:scale-110 transition-transform duration-300" />
            </div>
            
            {/* 컨텐츠 영역 */}
            <div className="p-6">
                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/50 rounded-lg flex items-center justify-center mb-3">
                    <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-2">{title}</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-4 line-clamp-2">{description}</p>
                <Link 
                    to={linkTo}
                    className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 text-sm font-medium hover:gap-2 transition-all duration-300">
                    {linkText} <ArrowRight size={16} />
                </Link>
            </div>
        </div>
    );
});

// 메인 페이지
export default function Home() {
    const { user, isAuthenticated } = usePLLab();
    const role = user?.role || null;
    
    // 피처 카드 데이터
    const features = [
        {
            icon: Code,
            title: '컴공 연구 프로젝트',
            description: 'PC와 연구실 서버를 통해, 독립적인 연구와 개발 환경을 제공하고, 팀워크와 협력 능력을 키웁니다.',
            linkTo: '/pllab/project',
            linkText: '연구 활동 보기'
        },
        {
            icon: Calendar,
            title: '랩 미팅 및 세미나',
            description: '프로젝트 과정에서 최신 기술을 익히고, 연구 결과를 공유하며 피드백을 받습니다.',
            linkTo: '/pllab/professor',
            linkText: '연구실 소개'
        },
        {
            icon: TrendingUp,
            title: '서로서로 도우며 성장',
            description: '서로 모르는 것이 있으면 물어봅니다. 이를 통해 함께 배우고 성장합니다.',
            linkTo: '/pllab/board',
            linkText: '더 알아보기'
        }
    ];
    
    return (
        <div className="min-h-screen bg-white dark:bg-slate-900">
            {/* 슬로건 섹션 */}
            <section className="py-12 px-4 text-center">
                <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                    Programming Language Laboratory
                </p>
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-2">
                    <span className="block">프로그래밍 언어의</span>
                    <span className="block text-blue-600 dark:text-blue-400">본질을 탐구합니다</span>
                </h1>
            </section>
            
            {/* 메인 이미지 섹션 */}
            <section className="relative">
                <div className="w-full h-64 md:h-80 lg:h-96 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600"></div>
                    <div className="absolute inset-0 opacity-20">
                        <div className="absolute top-10 left-10 w-32 h-32 bg-white rounded-full blur-3xl"></div>
                        <div className="absolute bottom-10 right-10 w-48 h-48 bg-white rounded-full blur-3xl"></div>
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-white rounded-full blur-3xl"></div>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center text-white">
                            <img 
                                src={PLLabLogo} 
                                alt="PL LAB Logo" 
                                className="h-24 md:h-32 w-auto mx-auto mb-4 drop-shadow-lg"
                            />
                            <p className="text-lg md:text-xl font-medium opacity-90">대진대학교 PL LAB</p>
                        </div>
                    </div>
                </div>
            </section>
            
            {/* 정보 바 */}
            <section className="py-8 px-4 bg-gray-50 dark:bg-slate-800">
                <div className="max-w-6xl mx-auto">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                        {/* 날씨 위젯 */}
                        <WeatherWidget />
                        
                        {/* 프로젝트 차트 */}
                        <ProjectChart />
                        
                        {/* 연구 활동 버튼 */}
                        <Link 
                            to="/pllab/project"
                            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors shadow-lg hover:shadow-xl"
                        >
                            <FlaskConical size={20} />
                            연구 활동 자세히 보기
                        </Link>
                    </div>
                </div>
            </section>
            
            {/* 중간 슬로건 */}
            <section className="py-12 px-4 text-center bg-white dark:bg-slate-900">
                <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                    What We Do
                </p>
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
                    <span className="block">다양한 연구와 실습을 통해</span>
                    <span className="block text-blue-600 dark:text-blue-400">전문성을 키웁니다</span>
                </h2>
            </section>
            
            {/* 피처 섹션 */}
            <section className="py-12 px-4 bg-gray-50 dark:bg-slate-800">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-10">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                            PL LAB의 핵심 활동
                        </h2>
                        <p className="text-gray-500 dark:text-gray-400">
                            우리 연구실에서 진행하는 다양한 연구 및 실습 활동을 알아보세요
                        </p>
                    </div>
                    
                    <div className="grid md:grid-cols-3 gap-6">
                        {features.map((feature, index) => (
                            <FeatureCard key={index} {...feature} delay={index * 100}/>
                        ))}
                    </div>
                </div>
            </section>
            
            {/* 하단 슬로건 */}
            <section className="py-12 px-4 text-center bg-white dark:bg-slate-900">
                <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                    Join Our Lab
                </p>
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-6">
                    <span className="block">함께 연구하고</span>
                    <span className="block text-blue-600 dark:text-blue-400">함께 성장합니다</span>
                </h2>
                
                {!isAuthenticated && (
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <Link to="/pllab/login"
                            className="px-6 py-3 border-2 border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-200 rounded-lg 
                                        font-medium hover:border-blue-500 hover:text-blue-600 dark:hover:border-blue-400 
                                        dark:hover:text-blue-400 transition-colors">
                            로그인
                        </Link>
                        <Link to="/pllab/join"
                            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors">
                            회원가입
                        </Link>
                    </div>
                )}
                
                {isAuthenticated && (
                    <p className="text-gray-600 dark:text-gray-400">
                        환영합니다, <span className="font-semibold text-blue-600 dark:text-blue-400">{user?.name}</span>님! 
                        <Link to="/pllab/board" className="ml-2 text-blue-600 dark:text-blue-400 hover:underline">
                            게시판 바로가기 →
                        </Link>
                    </p>
                )}
            </section>
            
            {/* 갤러리 섹션 */}
            <section className="py-12 px-4 bg-gray-50 dark:bg-slate-800">
                <div className="max-w-6xl mx-auto">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 text-center shadow-lg hover:shadow-xl transition-shadow">
                            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center mx-auto mb-3">
                                <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                            </div>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">10+</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">연구원</p>
                        </div>
                        
                        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 text-center shadow-lg hover:shadow-xl transition-shadow">
                            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/50 rounded-full flex items-center justify-center mx-auto mb-3">
                                <FolderKanban className="w-6 h-6 text-green-600 dark:text-green-400" />
                            </div>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">5+</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">진행 프로젝트</p>
                        </div>
                        
                        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 text-center shadow-lg hover:shadow-xl transition-shadow">
                            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/50 rounded-full flex items-center justify-center mx-auto mb-3">
                                <Calendar className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                            </div>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">주 1회</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">정기 세미나</p>
                        </div>
                        
                        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 text-center shadow-lg hover:shadow-xl transition-shadow">
                            <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/50 rounded-full flex items-center justify-center mx-auto mb-3">
                                <Monitor className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                            </div>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">20+</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">연구 장비</p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}