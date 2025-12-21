// ProjectHistory.jsx - 프로젝트 히스토리 페이지
import { useMemo, useCallback, memo } from 'react';
import { usePLLab } from './PLLabContext';
import { useNavigate } from 'react-router-dom';
import { formatDate, canManageProject } from './utils.jsx';
import { Archive, ArrowLeft, Calendar, Users, ExternalLink, Undo } from 'lucide-react';

// 히스토리 프로젝트 카드 컴포넌트
const HistoryCard = memo(({ project, members, canManage, onRestore }) => {
    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex justify-between items-start mb-4">
                <span className="text-xs px-3 py-1 rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 font-medium">
                    완료됨
                </span>
                {canManage && (
                    <button onClick={() => onRestore(project.id)} title="진행 중으로 복원"
                        className="p-2 text-gray-500 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors">
                        <Undo size={16}/>
                    </button>
                )}
            </div>
            
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                {project.title}
            </h3>
            
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                {project.description}
            </p>
            
            <div className="flex flex-wrap gap-4 text-sm text-gray-500 dark:text-gray-400 mb-4">
                <div className="flex items-center gap-1">
                    <Calendar size={14}/>
                    <span>{formatDate(project.startDate)} ~ {formatDate(project.endDate || project.completedAt)}</span>
                </div>
                <div className="flex items-center gap-1">
                    <Users size={14} />
                    <span>{members.length}명</span>
                </div>
            </div>
            
            {/* 참여 멤버 */}
            <div className="flex flex-wrap gap-2">
                {members.map(member => (
                    <span key={member.id} className="text-xs px-2 py-1 bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400 rounded-lg">
                        {member.name}
                    </span>
                ))}
            </div>
            
            {/* 완료일 */}
            {project.completedAt && (
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                        완료일: {formatDate(project.completedAt)}
                    </p>
                </div>
            )}
        </div>
    );
});

// 메인 히스토리 페이지
export default function ProjectHistory() {
    const { user, users, projects, restoreProject } = usePLLab();
    const navigate = useNavigate();
    
    // 권한 체크
    const canManage = useMemo(() => canManageProject(user?.role), [user]);
    
    // 아카이브된 프로젝트만
    const archivedProjects = useMemo(() => {
        return projects.filter(p => p.archived).sort((a, b) => 
            new Date(b.completedAt) - new Date(a.completedAt)
        );
    }, [projects]);
    
    const handleRestore = useCallback((id) => {
        if (confirm('이 프로젝트를 진행 중으로 복원하시겠습니까?')) {
            restoreProject(id);
        }
    }, [restoreProject]);
    
    const getProjectMembers = useCallback((project) => {
        return users.filter(u => project.memberIds?.includes(u.id));
    }, [users]);
    
    // 연도별 그룹화
    const projectsByYear = useMemo(() => {
        const grouped = {};
        archivedProjects.forEach(project => {
            const year = new Date(project.completedAt || project.startDate).getFullYear();
            if (!grouped[year]) grouped[year] = [];
            grouped[year].push(project);
        });
        return Object.entries(grouped).sort((a, b) => b[0] - a[0]);
    }, [archivedProjects]);
    
    return (
        <div className="min-h-screen py-8 px-4 bg-gray-50 dark:bg-slate-900">
            <div className="max-w-6xl mx-auto">
                {/* 헤더 */}
                <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                            <Archive className="text-blue-500" />
                            프로젝트 히스토리
                        </h1>
                        <p className="mt-2 text-gray-600 dark:text-gray-400">
                            완료된 프로젝트 아카이브
                        </p>
                    </div>
                    
                    <button onClick={() => navigate('/pllab/project')}
                        className="flex items-center gap-2 px-4 py-3 rounded-xl bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 font-medium 
                                    border border-gray-300 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
                        <ArrowLeft size={18}/>
                        진행 중 프로젝트
                    </button>
                </div>
                
                {/* 통계 */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg">
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">총 완료 프로젝트</p>
                        <p className="text-3xl font-bold text-gray-900 dark:text-white">{archivedProjects.length}</p>
                    </div>
                    {projectsByYear.slice(0, 3).map(([year, yearProjects]) => (
                        <div key={year} className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg">
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{year}년</p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white">{yearProjects.length}</p>
                        </div>
                    ))}
                </div>
                
                {/* 연도별 프로젝트 목록 */}
                {projectsByYear.length > 0 ? (
                    <div className="space-y-8">
                        {projectsByYear.map(([year, yearProjects]) => (
                            <div key={year}>
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                    <Calendar size={20} className="text-blue-500" />
                                    {year}년
                                    <span className="text-sm font-normal text-gray-500 dark:text-gray-400">
                                        ({yearProjects.length}개)
                                    </span>
                                </h2>
                                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {yearProjects.map(project => (
                                        <HistoryCard key={project.id} project={project} members={getProjectMembers(project)}
                                            canManage={canManage} onRestore={handleRestore}/>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-2xl">
                        <Archive size={48} className="mx-auto mb-4 text-gray-400"/>
                        <p className="text-gray-500 dark:text-gray-400">완료된 프로젝트가 없습니다.</p>
                    </div>
                )}
            </div>
        </div>
    );
}