// MemberManagement.jsx - 멤버 관리 페이지 (역할 변경, 멤버 목록)
import { useState, useMemo, useCallback, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePLLab } from './PLLabContext';
import { canChangeRole, getRoleLabel, Roles } from './utils.jsx';
import { GuestRestricted } from './components';
import { Users, Shield, Search, X, ChevronDown, Lock } from 'lucide-react';

// 구성원(member) 권한 제한 컴포넌트
const MemberRestricted = memo(() => {
    return (
        <div className="min-h-screen py-8 px-4 bg-gray-50 dark:bg-slate-900 flex items-center justify-center">
            <div className="max-w-md w-full bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-lg text-center">
                <div className="w-20 h-20 bg-amber-100 dark:bg-amber-900/50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Shield className="w-10 h-10 text-amber-600 dark:text-amber-400" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                    접근 권한이 없습니다
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                    랩장님과 김정민 교수님만 수정 권한이 있습니다.
                </p>
                <div className="flex flex-col gap-3">
                    <a href="/pllab" className="px-6 py-3 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium 
                                                hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
                        메인으로 돌아가기
                    </a>
                </div>
            </div>
        </div>
    );
});

// 역할 지정 컴포넌트
const RoleBadge = memo(({ role }) => {
    const colors = {
        admin: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
        professor: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
        leader: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
        member: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
        vacation: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
        alumni: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400',
        waiting: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
        guest: 'bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-400'
    };
    
    return (
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${colors[role]}`}>
            {getRoleLabel(role)}
        </span>
    );
});

// 멤버 카드 컴포넌트
const MemberCard = memo(({ member, currentUser, onRoleChange }) => {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    
    // 변경 가능한 역할 목록
    const availableRoles = useMemo(() => {
        return Object.values(Roles).filter(targetRole => 
            canChangeRole(currentUser?.role, member.role, targetRole, currentUser?.id, member.id)
        );
    }, [currentUser, member.role, member.id]);
    
    const canChangeRoles = availableRoles.length > 1; // 현재 역할 제외한 것이 있는지
    
    const handleRoleSelect = useCallback((newRole) => {
        if (newRole !== member.role) {
            onRoleChange(member.id, newRole);
        }
        setIsDropdownOpen(false);
    }, [member.id, member.role, onRoleChange]);
    
    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
            {/* 프로필 영역 */}
            <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-600 to-blue-500 flex items-center justify-center text-white font-bold text-lg">
                    {member.name.charAt(0)}
                </div>
                <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">{member.name}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{member.studentId}</p>
                </div>
            </div>
            
            {/* 정보 영역 */}
            <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400 mb-4">
                <p>학과: {member.department}</p>
                <p>전화: {member.phone}</p>
                {member.email && <p>이메일: {member.email}</p>}
            </div>
            
            {/* 역할 영역 */}
            <div className="relative">
                {canChangeRoles ? (
                    <div>
                        <button onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            className="w-full flex items-center justify-between p-3 rounded-xl border border-gray-300 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
                            <RoleBadge role={member.role}/>
                            <ChevronDown size={18} className={`text-gray-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                        </button>
                        
                        {isDropdownOpen && (
                            <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-gray-200 dark:border-slate-700 z-10 overflow-hidden">
                                {availableRoles.map(role => (
                                    <button key={role} onClick={() => handleRoleSelect(role)}
                                        className={`w-full p-3 text-left hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors 
                                            ${ role === member.role ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}>
                                        <RoleBadge role={role}/>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="p-3 rounded-xl bg-gray-50 dark:bg-slate-700/50">
                        <RoleBadge role={member.role} />
                    </div>
                )}
            </div>
        </div>
    );
});

// 메인 멤버 관리 페이지
export default function MemberManagement() {
    const { user, users, updateUser } = usePLLab();
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    
    // 관리 권한 체크
    const isManager = useMemo(() => {
        return [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER].includes(user?.role);
    }, [user?.role]);
    
    // 필터링된 사용자 (관리자는 모든 사용자에게 숨김)
    const filteredUsers = useMemo(() => {
        if (!users) return [];
        return users.filter(u => {
            // 관리자는 목록에서 제외
            if (u.role === Roles.ADMIN) {
                return false;
            }
            const matchesSearch = u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                 u.studentId?.includes(searchTerm) ||
                                 u.department?.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesRole = roleFilter === 'all' || u.role === roleFilter;
            return matchesSearch && matchesRole;
        });
    }, [users, searchTerm, roleFilter]);
    
    // 역할별 통계 (관리자 제외)
    const visibleUsers = useMemo(() => {
        if (!users) return [];
        return users.filter(u => u.role !== Roles.ADMIN);
    }, [users]);
    
    const roleStats = useMemo(() => {
        const stats = {};
        visibleUsers.forEach(u => {
            stats[u.role] = (stats[u.role] || 0) + 1;
        });
        return stats;
    }, [visibleUsers]);
    
    const handleRoleChange = useCallback(async (userId, newRole) => {
        const targetUser = users?.find(u => u.id === userId);
        if (!targetUser) return;
        
        // 랩장으로 변경하는 경우 (현재 랩장이 다른 사람을 랩장으로 지정)
        if (newRole === Roles.LEADER && user?.role === Roles.LEADER) {
            const confirmed = confirm(
                `${targetUser.name}님을 랩장으로 변경하시겠습니까?\n\n그동안 랩장으로 고생하셨습니다!`
            );
            
            if (confirmed) {
                // 새 랩장 지정
                await updateUser({ id: userId, role: Roles.LEADER });
                // 기존 랩장(본인)은 멤버로 변경
                await updateUser({ id: user.id, role: Roles.MEMBER });
                // Firebase onSnapshot이 자동으로 업데이트
                alert(`${targetUser.name}님이 새로운 랩장이 되었습니다.\n\n${user.name}님은 랩원으로 변경되었습니다.`);
                // 메인 페이지로 이동
                navigate('/pllab');
            }
        } else {
            // 일반 역할 변경
            if (confirm(`역할을 "${getRoleLabel(newRole)}"로 변경하시겠습니까?`)) {
                await updateUser({ id: userId, role: newRole });
            }
        }
    }, [updateUser, users, user, navigate]);
    
    // 게스트, 일반 구성원, 졸업생은 수정 권한 없음
    if (!user || user.role === 'guest' || user.role === Roles.MEMBER || user.role === Roles.ALUMNI) {
        return <MemberRestricted />;
    }
    
    return (
        <div className="min-h-screen py-8 px-4 pb-32 bg-gray-50 dark:bg-slate-900">
            <div className="max-w-6xl mx-auto">
                {/* 헤더 */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                        <Users className="text-blue-500" />
                        멤버 관리
                    </h1>
                    <p className="mt-2 text-gray-600 dark:text-gray-400">
                        연구실 멤버 정보 및 역할을 관리하세요
                    </p>
                </div>
                
                {/* 통계 카드 */}
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4 mb-8">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-lg">
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">전체</p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">{visibleUsers.length}</p>
                    </div>
                    {Object.values(Roles).filter(role => {
                        // 관리자 통계 숨김
                        if (role === Roles.ADMIN) return false;
                        return true;
                    }).map(role => (
                        <div key={role} className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-lg">
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{getRoleLabel(role)}</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{roleStats[role] || 0}</p>
                        </div>
                    ))}
                </div>
                
                {/* 필터 */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-lg mb-6">
                    <div className="flex flex-wrap gap-4">
                        {/* 검색 */}
                        <div className="flex-1 min-w-[200px] relative">
                            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input type="text" placeholder="이름, 학번, 학과 검색..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 
                                            dark:text-white focus:ring-2 focus:ring-blue-500"/>
                        </div>
                        
                        {/* 역할 필터 */}
                        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}
                            className="px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 
                                        text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500">
                            <option value="all">전체 역할</option>
                            {Object.values(Roles).map(role => (
                                <option key={role} value={role}>
                                    {getRoleLabel(role)}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
                
                {/* 멤버 목록 */}
                {filteredUsers.length > 0 ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredUsers.map(member => (
                            <MemberCard key={member.id} member={member} currentUser={user} onRoleChange={handleRoleChange}/>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-2xl">
                        <Users size={48} className="mx-auto mb-4 text-gray-400" />
                        <p className="text-gray-500 dark:text-gray-400">멤버가 없습니다.</p>
                    </div>
                )}
            </div>
        </div>
    );
}