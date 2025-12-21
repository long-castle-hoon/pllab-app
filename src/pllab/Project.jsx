// Project.jsx - 프로젝트 관리 페이지 (진행 중인 프로젝트)
import { useState, useMemo, useCallback, memo, useEffect } from 'react';
import { usePLLab } from './PLLabContext';
import { useNavigate } from 'react-router-dom';
import { canManageProject, canEditProject, canCreateProject, canDeleteProject, getProjectStatusLabel,
            ProjectStatus, Roles, formatDate } from './utils.jsx';
import { FolderKanban, Plus, Edit, Trash2, X, Archive, Clock, Users, ExternalLink } from 'lucide-react';

// 날짜 만료 여부 체크 함수
const isProjectExpired = (endDate) => {
    if (!endDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(0, 0, 0, 0);
    return end < today;
};

// 실제 표시할 상태 계산
const getDisplayStatus = (project) => {
    if (project.status === 'completed') return 'completed';
    if (isProjectExpired(project.endDate)) return 'completed';
    return project.status;
};

// 프로젝트 카드 컴포넌트
const ProjectCard = memo(({ project, members, canEdit, canManage, canDelete, onEdit, onDelete, onArchive }) => {
    const statusColors = {
        planning: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
        'in-progress': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
        completed: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
        paused: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
    };
    
    // 진행률 계산
    const progress = project.progress || 0;
    
    // 실제 표시할 상태
    const displayStatus = getDisplayStatus(project);
    const expired = isProjectExpired(project.endDate) && project.status !== 'completed';
    
    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col h-full">
            {/* 헤더: 프로젝트명 */}
            <div className="p-4 border-b border-gray-200 dark:border-slate-700">
                <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                        <span className={`text-xs px-3 py-1 rounded-full font-medium ${statusColors[displayStatus]}`}>
                            {getProjectStatusLabel(displayStatus)}
                            {expired && ' (만료)'}
                        </span>
                    </div>
                    
                    {(canEdit || canManage || canDelete) && (
                        <div className="flex gap-1">
                            {canEdit && (
                                <button onClick={() => onEdit(project)}
                                    className="p-2 text-gray-500 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors">
                                    <Edit size={16}/>
                                </button>
                            )}
                            {canManage && displayStatus === 'completed' && (
                                <button onClick={() => onArchive(project.id)} title="히스토리로 이동"
                                    className="p-2 text-gray-500 hover:text-purple-500 hover:bg-purple-50 dark:hover:bg-purple-900/30 rounded-lg transition-colors">
                                    <Archive size={16}/>
                                </button>
                            )}
                            {canDelete && (
                                <button onClick={() => onDelete(project.id)}
                                    className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors">
                                    <Trash2 size={16}/>
                                </button>
                            )}
                        </div>
                    )}
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    {project.title}
                </h3>
            </div>
            
            {/* 스크롤 영역 */}
            <div className="p-4 flex-1 overflow-y-auto max-h-48">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    {project.description}
                </p>
            
                {/* 진행률 바 */}
                <div className="mb-4">
                    <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400 mb-1">
                        <span>진행률</span>
                        <span>{progress}%</span>
                    </div>
                    <div className="h-2 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-blue-600 to-blue-400 rounded-full transition-all duration-500"
                            style={{ width: `${progress}%` }}/>
                    </div>
                </div>
                
                <div className="flex flex-wrap gap-4 text-sm text-gray-500 dark:text-gray-400">
                    <div className="flex items-center gap-1">
                        <Clock size={14}/>
                        <span>{formatDate(project.startDate)} ~ {project.endDate ? formatDate(project.endDate) : '진행중'}</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <Users size={14} />
                        <span>{members.length + (project.externalMembers?.length || 0)}명</span>
                    </div>
                </div>
                
                {/* 참여 멤버 */}
                <div className="mt-4 flex flex-wrap gap-2">
                    {members.slice(0, 5).map(member => (
                        <span key={member.id} className="text-xs px-2 py-1 bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400 rounded-lg">
                            {member.name}
                        </span>
                    ))}
                    {/* 외부 참여자 */}
                    {project.externalMembers?.slice(0, Math.max(0, 5 - members.length)).map((name, idx) => (
                        <span key={`ext-${idx}`} className="text-xs px-2 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-lg">
                            {name} (외부)
                        </span>
                    ))}
                    {(members.length + (project.externalMembers?.length || 0)) > 5 && (
                        <span className="text-xs px-2 py-1 bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400 rounded-lg">
                            +{(members.length + (project.externalMembers?.length || 0)) - 5}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
});

// 프로젝트 모달 컴포넌트
const ProjectModal = memo(({ isOpen, onClose, project, users, onSave }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        status: 'planning',
        progress: 0,
        startDate: new Date().toISOString().split('T')[0],
        endDate: '',
        memberIds: [],
        externalMembers: []
    });
    
    const [externalName, setExternalName] = useState('');
    
    // project가 변경될 때 formData 업데이트
    useEffect(() => {
        if (project) {
            setFormData({
                title: project.title || '',
                description: project.description || '',
                status: project.status || 'planning',
                progress: project.progress || 0,
                startDate: project.startDate || new Date().toISOString().split('T')[0],
                endDate: project.endDate || '',
                memberIds: project.memberIds || [],
                externalMembers: project.externalMembers || []
            });
        } else {
            setFormData({
                title: '',
                description: '',
                status: 'planning',
                progress: 0,
                startDate: new Date().toISOString().split('T')[0],
                endDate: '',
                memberIds: [],
                externalMembers: []
            });
        }
        setExternalName('');
    }, [project]);
    
    const handleChange = useCallback((e) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({ 
            ...prev, 
            [name]: type === 'number' ? parseInt(value) : value 
        }));
    }, []);
    
    const handleMemberToggle = useCallback((userId) => {
        setFormData(prev => ({
            ...prev,
            memberIds: prev.memberIds.includes(userId)
                ? prev.memberIds.filter(id => id !== userId)
                : [...prev.memberIds, userId]
        }));
    }, []);
    
    const handleAddExternal = useCallback(() => {
        if (externalName.trim()) {
            setFormData(prev => ({
                ...prev,
                externalMembers: [...prev.externalMembers, externalName.trim()]
            }));
            setExternalName('');
        }
    }, [externalName]);
    
    const handleRemoveExternal = useCallback((name) => {
        setFormData(prev => ({
            ...prev,
            externalMembers: prev.externalMembers.filter(n => n !== name)
        }));
    }, []);
    
    const handleSubmit = useCallback((e) => {
        e.preventDefault();
        onSave({
            ...project,
            ...formData,
            id: project?.id || Date.now().toString()
        });
        onClose();
    }, [formData, project, onSave, onClose]);
    
    if (!isOpen) return null;
    
    // 멤버 선택 가능한 사용자 (랩장, 랩원만)
    const selectableUsers = users.filter(u => 
        [Roles.LEADER, Roles.MEMBER].includes(u.role)
    );
    
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl"
                onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                        {project ? '프로젝트 수정' : '새 프로젝트'}
                    </h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg">
                        <X size={20} className="text-gray-500" />
                    </button>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            프로젝트명
                        </label>
                        <input type="text" name="title" value={formData.title} onChange={handleChange} required
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 
                                        dark:text-white focus:ring-2 focus:ring-blue-500"/>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            설명
                        </label>
                        <textarea name="description" value={formData.description} onChange={handleChange} rows={3}
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 
                                        dark:text-white focus:ring-2 focus:ring-blue-500 resize-none"/>
                    </div>
                    
                    <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                상태
                            </label>
                            <select name="status" value={formData.status} onChange={handleChange}
                                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 
                                            dark:text-white focus:ring-2 focus:ring-blue-500">
                                {Object.entries(ProjectStatus).map(([key, value]) => (
                                    <option key={value} value={value}>
                                        {getProjectStatusLabel(value)}
                                    </option>
                                ))}
                            </select>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                진행률 ({formData.progress}%)
                            </label>
                            <input type="range" name="progress" value={formData.progress} onChange={handleChange}
                                min="0" max="100" step="5" className="w-full"/>
                        </div>
                    </div>
                    
                    <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                시작일
                            </label>
                            <input type="date" name="startDate" value={formData.startDate} onChange={handleChange} required
                                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 
                                            dark:text-white focus:ring-2 focus:ring-blue-500"/>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                종료일 (선택)
                            </label>
                            <input type="date" name="endDate" value={formData.endDate} onChange={handleChange}
                                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 
                                            text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"/>
                        </div>
                    </div>
                    
                    {/* 참여 멤버 */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            참여 멤버 (랩장/랩원)
                        </label>
                        <div className="max-h-40 overflow-y-auto border border-gray-300 dark:border-slate-600 rounded-xl p-3 space-y-2">
                            {selectableUsers.length > 0 ? (
                                selectableUsers.map(u => (
                                    <label key={u.id} className="flex items-center gap-3 cursor-pointer">
                                        <input type="checkbox" checked={formData.memberIds.includes(u.id)} onChange={() => handleMemberToggle(u.id)}
                                            className="rounded text-blue-600 focus:ring-blue-500"/>
                                        <span className="text-gray-700 dark:text-gray-300">{u.name}</span>
                                        <span className="text-xs text-gray-500">({u.role === 'leader' ? '랩장' : '랩원'})</span>
                                    </label>
                                ))
                            ) : (
                                <p className="text-gray-500 dark:text-gray-400 text-sm">선택 가능한 멤버가 없습니다.</p>
                            )}
                        </div>
                    </div>
                    
                    {/* 외부인 참여자 */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            외부 참여자
                        </label>
                        <div className="flex gap-2 mb-2">
                            <input type="text" value={externalName} onChange={(e) => setExternalName(e.target.value)} placeholder="외부인 이름 입력"
                                className="flex-1 px-4 py-2 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 
                                            dark:text-white focus:ring-2 focus:ring-blue-500"
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleAddExternal();
                                    }
                                }}/>
                            <button type="button" onClick={handleAddExternal}
                                className="px-4 py-2 rounded-xl bg-green-500 text-white font-medium hover:bg-green-600 transition-colors">
                                추가
                            </button>
                        </div>
                        {formData.externalMembers.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                                {formData.externalMembers.map((name, idx) => (
                                    <span key={idx} className="inline-flex items-center gap-1 px-3 py-1 bg-orange-100 
                                                                dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 rounded-full text-sm">
                                        {name}
                                        <button type="button" onClick={() => handleRemoveExternal(name)} className="hover:text-orange-900 dark:hover:text-orange-200">
                                            <X size={14}/>
                                        </button>
                                    </span>
                                ))}
                            </div>
                        )}
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            연구실 외부 참여자 이름을 입력하세요.
                        </p>
                    </div>
                    
                    <div className="flex gap-3 pt-4">
                        <button type="button" onClick={onClose} className="flex-1 py-3 px-4 rounded-xl border border-gray-300 dark:border-slate-600 
                                                                            text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
                            취소
                        </button>
                        <button type="submit" className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 text-white font-medium shadow-lg 
                                                        hover:shadow-xl transition-all duration-300">
                            {project ? '수정' : '등록'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
});

// 메인 프로젝트 페이지
export default function Project() {
    const { user, users, projects, addProject, updateProject, deleteProject, archiveProject } = usePLLab();
    const navigate = useNavigate();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProject, setEditingProject] = useState(null);
    const [statusFilter, setStatusFilter] = useState('all');
    
    // 권한 체크
    const canManage = useMemo(() => canManageProject(user?.role), [user]);
    const canCreate = useMemo(() => canCreateProject(user?.role), [user]);
    
    // 진행 중인 프로젝트만
    const activeProjects = useMemo(() => {
        return projects.filter(p => !p.archived);
    }, [projects]);
    
    // 필터링된 프로젝트
    const filteredProjects = useMemo(() => {
        if (statusFilter === 'all') return activeProjects;
        return activeProjects.filter(p => p.status === statusFilter);
    }, [activeProjects, statusFilter]);
    
    // 24시간 후 자동 아카이브 체크
    useEffect(() => {
        const completedProjects = activeProjects.filter(p => 
            p.status === 'completed' && 
            p.completedAt &&
            (Date.now() - new Date(p.completedAt).getTime()) > 24 * 60 * 60 * 1000
        );
        
        completedProjects.forEach(p => {
            archiveProject(p.id);
        });
    }, [activeProjects, archiveProject]);
    
    const handleEdit = useCallback((project) => {
        setEditingProject(project);
        setIsModalOpen(true);
    }, []);
    
    const handleDelete = useCallback((id) => {
        if (confirm('정말 삭제하시겠습니까?')) {
            deleteProject(id);
        }
    }, [deleteProject]);
    
    const handleArchive = useCallback(async (id) => {
        if (confirm('이 프로젝트를 보관하시겠습니까?')) {
            await archiveProject(id);
        }
    }, [archiveProject]);
    
    const handleSave = useCallback(async (projectData) => {
        const isCompleting = editingProject?.status !== 'completed' && projectData.status === 'completed';
        
        if (isCompleting) {
            projectData.completedAt = new Date().toISOString();
        }
        
        if (editingProject) {
            await updateProject(projectData);
        } else {
            // 새 프로젝트 생성 시 creatorId 추가
            projectData.creatorId = user.id;
            await addProject(projectData);
        }
        setEditingProject(null);
    }, [editingProject, user, addProject, updateProject]);
    
    const getProjectMembers = useCallback((project) => {
        return users.filter(u => project.memberIds?.includes(u.id));
    }, [users]);
    
    return (
        <div className="min-h-screen py-8 px-4 bg-gray-50 dark:bg-slate-900">
            <div className="max-w-6xl mx-auto">
                {/* 헤더 */}
                <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                            <FolderKanban className="text-blue-500" />
                            프로젝트
                        </h1>
                        <p className="mt-2 text-gray-600 dark:text-gray-400">
                            연구실 프로젝트 현황을 관리하세요
                        </p>
                    </div>
                    
                    <div className="flex gap-3">
                        <button onClick={() => navigate('/pllab/project-history')} className="flex items-center gap-2 px-4 py-3 rounded-xl bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 
                                                                                                font-medium border border-gray-300 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
                            <Archive size={18}/>
                            히스토리
                        </button>
                        
                        {canCreate && (
                            <button onClick={() => setIsModalOpen(true)}
                                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 text-white font-medium shadow-lg 
                                            hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5">
                                <Plus size={20} />
                                새 프로젝트
                            </button>
                        )}
                    </div>
                </div>
                
                {/* 상태 필터 */}
                <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                    {[
                        { value: 'all', label: '전체' },
                        { value: 'planning', label: '기획중' },
                        { value: 'in-progress', label: '진행중' },
                        { value: 'paused', label: '일시중지' },
                        { value: 'completed', label: '완료' }
                    ].map(({ value, label }) => (
                        <button
                            key={value}
                            onClick={() => setStatusFilter(value)}
                            className={`px-4 py-2 rounded-xl font-medium whitespace-nowrap transition-all duration-300 
                                ${ statusFilter === value
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700'
                                }`}>
                            {label}
                        </button>
                    ))}
                </div>
                
                {/* 프로젝트 목록 */}
                {filteredProjects.length > 0 ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredProjects.map(project => (
                            <ProjectCard key={project.id} project={project} members={getProjectMembers(project)}
                                canEdit={canEditProject(user?.role, project.memberIds, user?.id)}
                                canDelete={canDeleteProject(user?.role, project.creatorId, user?.id)}
                                canManage={canManage} onEdit={handleEdit} onDelete={handleDelete} onArchive={handleArchive}/>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-2xl">
                        <FolderKanban size={48} className="mx-auto mb-4 text-gray-400" />
                        <p className="text-gray-500 dark:text-gray-400">프로젝트가 없습니다.</p>
                    </div>
                )}
                
                {/* 모달 */}
                <ProjectModal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setEditingProject(null); }}
                    project={editingProject} users={users} onSave={handleSave}/>
            </div>
        </div>
    );
}