// Attendance.jsx - 출석 관리 페이지 및 통계
import { useState, useMemo, useCallback, memo } from 'react';
import { usePLLab } from './PLLabContext';
import { getAttendanceLabel, AttendanceStatus, Roles, useCurrentTime, 
            calculateWorkMinutes, formatWorkTime } from './utils.jsx';
import { GuestRestricted } from './components';
import { Clock, Calendar, TrendingUp, CheckCircle, XCircle, Trash2, 
            Users, BarChart3, ClipboardList } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
            ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

// 출석 통계 차트
const AttendanceChart = memo(({ attendances, title = "출석 통계" }) => {
    const currentTime = useCurrentTime();
    
    // 시간 계산 함수 (분 단위)
    const calculateMinutes = useCallback((attendance) => {
        return calculateWorkMinutes(attendance, currentTime);
    }, [currentTime]);
    
    // 월별 출석 통계 계산 (일수로 계산 - 중복 날짜 제거)
    const monthlyData = useMemo(() => {
        const months = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];
        const data = months.map((month, index) => {
            // 해당 월의 고유 날짜 수 계산
            const uniqueDates = new Set(
                attendances
                    .filter(a => new Date(a.date).getMonth() === index)
                    .map(a => a.date)
            );
            return { month, count: uniqueDates.size };
        });
        return data;
    }, [attendances]);
    
    // 상태별 시간 분포 (분 단위)
    const statusData = useMemo(() => {
        const times = {
            present: 0,
            class: 0,
            home: 0,
            out: 0
        };
        
        attendances.forEach(a => {
            const minutes = calculateMinutes(a);
            if (times[a.status] !== undefined) {
                times[a.status] += minutes;
            }});
        
        return [
            { name: '재실', value: times.present, color: '#22c55e' },
            { name: '수업', value: times.class, color: '#3b82f6' },
            { name: '퇴실', value: times.home, color: '#6b7280' },
            { name: '외출', value: times.out, color: '#f59e0b' }
        ].filter(d => d.value > 0);
    }, [attendances, calculateMinutes]);
    
    return (
        <div className="grid md:grid-cols-2 gap-6">
            {/* 월별 출석 차트 (일수) */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                    <TrendingUp size={20} className="text-blue-500" />
                    월별 출석 현황 (일수)
                </h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={monthlyData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb"/>
                            <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#9ca3af"/>
                            <YAxis tick={{ fontSize: 12 }} stroke="#9ca3af" />
                            <Tooltip contentStyle={{  backgroundColor: '#1f2937', 
                                    border: 'none', borderRadius: '8px', color: '#fff' }}
                                formatter={(value) => [`${value}일`, '출석 일수']}/>
                            <Bar dataKey="count" fill="url(#colorGradient)" radius={[4, 4, 0, 0]}/>
                            <defs>
                                <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#3b82f6"/>
                                    <stop offset="100%" stopColor="#1d4ed8"/>
                                </linearGradient>
                            </defs>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
            
            {/* 상태별 시간 분포 차트 */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                    <Calendar size={20} className="text-blue-500"/>
                    상태별 시간 분포
                    <span className="text-xs text-gray-500 ml-2">(1분 단위 업데이트)</span>
                </h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie data={statusData} cx="50%" cy="50%" innerRadius={60}
                                outerRadius={80} paddingAngle={5} dataKey="value"
                                label={({ name, value }) => `${name} ${formatWorkTime(value)}`}>
                                {statusData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip formatter={(value) => [formatWorkTime(value), '시간']}/>
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* 상태별 시간 요약 */}
                <div className="grid grid-cols-2 gap-2 mt-4">
                    {statusData.map(item => (
                        <div key={item.name} className="flex items-center gap-2 text-sm">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                            <span className="text-gray-600 dark:text-gray-400">{item.name}:</span>
                            <span className="font-medium text-gray-900 dark:text-white">{formatWorkTime(item.value)}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
});

// 멤버별 출석 통계 컴포넌트
const MemberAttendanceStats = memo(({ users, attendances }) => {
    const [selectedMember, setSelectedMember] = useState(null);
    const currentTime = useCurrentTime();
    
    // 멤버 목록 (admin, professor, guest 제외 - 랩원과 랩장만 표시)
    const members = useMemo(() => {
        return users.filter(u => 
            u.role !== 'guest' && 
            u.role !== Roles.ADMIN &&
            u.role !== Roles.PROFESSOR
        );
    }, [users]);
    
    // 재실 시간 계산 함수
    const calcMinutes = useCallback((attendance) => {
        return calculateWorkMinutes(attendance, currentTime);
    }, [currentTime]);
    
    // 멤버별 출석 요약 통계
    const memberStats = useMemo(() => {
        return members.map(member => {
            const memberAttendances = attendances.filter(a => a.userId === member.id);
            const presentCount = memberAttendances.filter(a => a.status === 'present').length;
            const classCount = memberAttendances.filter(a => a.status === 'class').length;
            const homeCount = memberAttendances.filter(a => a.status === 'home').length;
            const outCount = memberAttendances.filter(a => a.status === 'out').length;
            const total = memberAttendances.length;
            
            // 총 재실 시간 계산 (분 단위)
            const totalWorkMinutes = memberAttendances.reduce((sum, att) => {
                return sum + calcMinutes(att);
            }, 0);
            
            // 현재 재실 중인지 체크
            const today = new Date().toISOString().split('T')[0];
            const todayRecord = memberAttendances.find(a => a.date === today && a.status === 'present' && !a.checkOutTime);
            const isCurrentlyPresent = !!todayRecord;
            
            return {
                ...member,
                total,
                presentCount,
                classCount,
                homeCount,
                outCount,
                totalWorkMinutes,
                isCurrentlyPresent,
                attendances: memberAttendances
            };
        }).sort((a, b) => b.totalWorkMinutes - a.totalWorkMinutes); // 재실 시간 기준으로 정렬
    }, [members, attendances, calcMinutes]);
    
    // 선택된 멤버의 출석 기록
    const selectedMemberAttendances = useMemo(() => {
        if (!selectedMember) return [];
        return attendances.filter(a => a.userId === selectedMember.id);
    }, [selectedMember, attendances]);

    // 전체 통계 요약
    const totalStats = useMemo(() => {
        const total = attendances.length;
        const present = attendances.filter(a => a.status === 'present').length;
        const classCount = attendances.filter(a => a.status === 'class').length;
        const home = attendances.filter(a => a.status === 'home').length;
        const out = attendances.filter(a => a.status === 'out').length;
        return { total, present, classCount, home, out };
    }, [attendances]);

    // 멤버별 재실 시간 비교 차트 데이터
    const memberChartData = useMemo(() => {
        return memberStats.map(m => ({
            name: m.name,
            재실시간: m.totalWorkMinutes,
            재실시간_시간: Math.round(m.totalWorkMinutes / 60 * 10) / 10, // 시간 단위 (소수점 1자리)
            isCurrentlyPresent: m.isCurrentlyPresent
        }));
    }, [memberStats]);
    
    // 차트 동적 가로축 최대값 계산 및 시간/분 단위 결정
    const maxWorkMinutes = useMemo(() => {
        const max = Math.max(...memberStats.map(m => m.totalWorkMinutes), 0);
        return Math.ceil(max / 30) * 30 || 60; // 30분 단위로 올림, 최소 60분
    }, [memberStats]);
    
    // 60분 이상이면 시간 단위, 미만이면 분 단위
    const useHourUnit = maxWorkMinutes >= 60;
    
    return (
        <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <Users size={24} className="text-purple-500" />
                멤버별 출석 통계
            </h2>

            {/* 전체 요약 카드 */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-4 text-white shadow-lg">
                    <p className="text-purple-100 text-sm">총 기록</p>
                    <p className="text-2xl font-bold">{totalStats.total}</p>
                </div>
                <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-4 text-white shadow-lg">
                    <p className="text-green-100 text-sm">재실</p>
                    <p className="text-2xl font-bold">{totalStats.present}</p>
                </div>
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-4 text-white shadow-lg">
                    <p className="text-blue-100 text-sm">수업</p>
                    <p className="text-2xl font-bold">{totalStats.classCount}</p>
                </div>
                <div className="bg-gradient-to-br from-gray-500 to-gray-600 rounded-xl p-4 text-white shadow-lg">
                    <p className="text-gray-100 text-sm">퇴실</p>
                    <p className="text-2xl font-bold">{totalStats.home}</p>
                </div>
                <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-4 text-white shadow-lg">
                    <p className="text-orange-100 text-sm">외출</p>
                    <p className="text-2xl font-bold">{totalStats.out}</p>
                </div>
            </div>

            {/* 멤버별 재실 시간 비교 차트 */}
            {memberChartData.length > 0 && (
                <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg mb-6">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                        <TrendingUp size={20} className="text-blue-500" />
                        멤버별 총 재실 시간 비교
                        <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">재실 멤버 1분 단위로 업데이트 중</span>
                    </h3>
                    <div style={{ height: Math.max(300, memberChartData.length * 40) }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={memberChartData} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                <XAxis type="number" tick={{ fontSize: 12 }} stroke="#9ca3af"
                                    domain={[0, useHourUnit ? Math.ceil(maxWorkMinutes / 60) : maxWorkMinutes]}
                                    tickFormatter={(value) => useHourUnit ? `${value}시간` : `${value}분`}/>
                                <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} stroke="#9ca3af" width={80}/>
                                <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', 
                                            borderRadius: '8px', color: '#fff' }} 
                                        formatter={(value, name, props) => {
                                            const minutes = props.payload.재실시간;
                                            const hours = Math.floor(minutes / 60);
                                            const mins = minutes % 60;
                                            return [`${hours}시간 ${mins}분 (${minutes}분)`, '재실 시간'];
                                        }}/>
                                <Bar dataKey={useHourUnit ? "재실시간_시간" : "재실시간"}
                                        fill="url(#workTimeGradient)" radius={[0, 4, 4, 0]}/>
                                <defs>
                                    <linearGradient id="workTimeGradient" x1="0" y1="0" x2="1" y2="0">
                                        <stop offset="0%" stopColor="#22c55e" />
                                        <stop offset="100%" stopColor="#16a34a" />
                                    </linearGradient>
                                </defs>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="flex justify-center mt-4">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-green-500"></div>
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                                                총 재실 시간 {useHourUnit ? '(시간)' : '(분)'}</span>
                        </div>
                    </div>
                </div>
            )}
            
            {/* 멤버 목록 테이블 */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg mb-6">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-gray-200 dark:border-slate-700">
                                <th className="text-left py-3 px-4 text-gray-600 dark:text-gray-400 font-medium">이름</th>
                                <th className="text-left py-3 px-4 text-gray-600 dark:text-gray-400 font-medium">역할</th>
                                <th className="text-center py-3 px-4 text-gray-600 dark:text-gray-400 font-medium">
                                    <span className="text-purple-500">재실시간</span>
                                </th>
                                <th className="text-center py-3 px-4 text-gray-600 dark:text-gray-400 font-medium">총 기록</th>
                                <th className="text-center py-3 px-4 text-gray-600 dark:text-gray-400 font-medium">
                                    <span className="text-green-500">재실</span>
                                </th>
                                <th className="text-center py-3 px-4 text-gray-600 dark:text-gray-400 font-medium">
                                    <span className="text-blue-500">수업</span>
                                </th>
                                <th className="text-center py-3 px-4 text-gray-600 dark:text-gray-400 font-medium">
                                    <span className="text-gray-500">퇴실</span>
                                </th>
                                <th className="text-center py-3 px-4 text-gray-600 dark:text-gray-400 font-medium">
                                    <span className="text-orange-500">외출</span>
                                </th>
                                <th className="text-center py-3 px-4 text-gray-600 dark:text-gray-400 font-medium">상세</th>
                            </tr>
                        </thead>
                        <tbody>
                            {memberStats.map(member => (
                                <tr 
                                    key={member.id} 
                                    className={`border-b border-gray-100 dark:border-slate-700/50 hover:bg-gray-50 
                                                    dark:hover:bg-slate-700/30 transition-colors 
                                                ${ selectedMember?.id === member.id ? 'bg-blue-50 dark:bg-blue-900/20' : '' }`}>
                                    <td className="py-3 px-4 text-gray-900 dark:text-white font-medium">
                                        {member.name}
                                    </td>
                                    <td className="py-3 px-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium 
                                        ${ member.role === Roles.LEADER ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                                            member.role === Roles.MEMBER ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                            member.role === Roles.ALUMNI ? 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400' :
                                            'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400'
                                        }`}>
                                            {member.role === Roles.LEADER ? '랩장' :
                                             member.role === Roles.MEMBER ? '랩원' :
                                             member.role === Roles.ALUMNI ? '졸업생' : member.role}
                                        </span>
                                    </td>
                                    <td className="py-3 px-4 text-center text-purple-600 dark:text-purple-400 font-semibold">
                                        <span className={member.isCurrentlyPresent ? 'animate-pulse' : ''}>
                                            {Math.floor(member.totalWorkMinutes / 60)}h {member.totalWorkMinutes % 60}m
                                        </span>
                                        {member.isCurrentlyPresent && (
                                            <span className="ml-1 text-xs text-green-500">●</span>
                                        )}
                                    </td>
                                    <td className="py-3 px-4 text-center text-gray-900 dark:text-white font-semibold">
                                        {member.total}
                                    </td>
                                    <td className="py-3 px-4 text-center text-green-600 dark:text-green-400">
                                        {member.presentCount}
                                    </td>
                                    <td className="py-3 px-4 text-center text-blue-600 dark:text-blue-400">
                                        {member.classCount}
                                    </td>
                                    <td className="py-3 px-4 text-center text-gray-600 dark:text-gray-400">
                                        {member.homeCount}
                                    </td>
                                    <td className="py-3 px-4 text-center text-orange-600 dark:text-orange-400">
                                        {member.outCount}
                                    </td>
                                    <td className="py-3 px-4 text-center">
                                        <button onClick={() => 
                                                            setSelectedMember(selectedMember?.id === member.id ? null : member)}
                                            className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors 
                                                ${ selectedMember?.id === member.id 
                                                    ? 'bg-blue-600 text-white' 
                                                    : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600'
                                                }`}>
                                            {selectedMember?.id === member.id ? '닫기' : '보기'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            
            {/* 선택된 멤버의 상세 통계 및 로그 */}
            {selectedMember && (
                <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 
                                    rounded-2xl p-6 shadow-lg">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                        <BarChart3 size={20} className="text-purple-500"/>
                        {selectedMember.name}님의 출석 통계
                    </h3>
                    <AttendanceChart attendances={selectedMemberAttendances} />
                    
                    {/* 출석 로그 목록 */}
                    {selectedMemberAttendances.length > 0 && (
                        <div className="mt-6">
                            <h4 className="text-md font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                                <ClipboardList size={18} className="text-blue-500" />
                                최근 출석 기록 (최신 20건)
                            </h4>
                            <div className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden">
                                <div className="max-h-64 overflow-y-auto">
                                    <table className="w-full text-sm">
                                        <thead className="sticky top-0 bg-gray-100 dark:bg-slate-700">
                                            <tr>
                                                <th className="py-2 px-3 text-left text-gray-600 dark:text-gray-400">날짜</th>
                                                <th className="py-2 px-3 text-left text-gray-600 dark:text-gray-400">상태</th>
                                                <th className="py-2 px-3 text-left text-gray-600 dark:text-gray-400">체크인</th>
                                                <th className="py-2 px-3 text-left text-gray-600 dark:text-gray-400">체크아웃</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {selectedMemberAttendances
                                                .sort((a, b) => new Date(b.date) - new Date(a.date))
                                                .slice(0, 20)
                                                .map((att, idx) => (
                                                    <tr key={att.id} className={idx % 2 === 0 ? 'bg-gray-50 dark:bg-slate-800' : 'bg-white dark:bg-slate-700/50'}>
                                                        <td className="py-2 px-3 text-gray-900 dark:text-white">{att.date}</td>
                                                        <td className="py-2 px-3">
                                                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium 
                                                            ${  att.status === 'present' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                                                att.status === 'class' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                                                                att.status === 'out' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' :
                                                                'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400'
                                                            }`}>
                                                                {getAttendanceLabel(att.status)}
                                                            </span>
                                                        </td>
                                                        <td className="py-2 px-3 text-gray-600 dark:text-gray-400">{att.checkInTime || '-'}</td>
                                                        <td className="py-2 px-3 text-gray-600 dark:text-gray-400">{att.checkOutTime || '-'}</td>
                                                    </tr>
                                                ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
});

// 출석 상태 버튼 컴포넌트
function StatusButton({ status, currentStatus, onClick }) {
    const colors = {
        present: 'from-green-500 to-green-600',
        class: 'from-blue-500 to-blue-600',
        home: 'from-gray-500 to-gray-600',
        out: 'from-orange-500 to-orange-600'
    };
    
    const isActive = currentStatus === status;
    const handleClick = () => {
        onClick(status);
    };
    
    return (
        <button
            type="button"
            onClick={handleClick}
            className={`flex-1 py-4 px-6 rounded-xl font-medium transition-all duration-300 cursor-pointer 
                ${ isActive
                    ? `bg-gradient-to-r ${colors[status]} text-white shadow-lg`
                    : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600'
                }`} >
            {getAttendanceLabel(status)}
        </button>
    );
}

// 메인 출석 페이지
export default function Attendance() {
    const { user, attendances, addAttendance, updateAttendance, deleteAttendance, users } = usePLLab();
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const currentTime = useCurrentTime();
    
    // 관리자/교수님의 출석은 시스템 통계에서 제외 — 보여줄 대상은 일반 멤버들
    const filteredAttendances = useMemo(() => {
        if (!attendances || !users) return [];
        const excluded = [Roles.ADMIN, Roles.PROFESSOR];
        return attendances.filter(a => {
            const u = users.find(x => x.id === a.userId);
            if (!u) return false;
            return !excluded.includes(u.role);
        });
    }, [attendances, users]);

    // 오늘 내 출석 기록 (관리자/교수님은 개인 출석 없음) - 가장 최근 기록
    const todayAttendance = useMemo(() => {
        if (!user) return null;
        if (!attendances) return null;
        if ([Roles.ADMIN, Roles.PROFESSOR].includes(user.role)) return null;
        const today = new Date().toISOString().split('T')[0];
        const todayRecords = attendances.filter(a => 
            a.userId === user?.id && 
            a.date === today
        );
        // 가장 최근 기록 반환
        return todayRecords.length > 0 ? todayRecords[todayRecords.length - 1] : null;
    }, [attendances, user]);

    // 선택한 날짜의 모든 출석 기록 (관리자/교수님 기록은 제외)
    const dateAttendances = useMemo(() => {
        return filteredAttendances.filter(a => a.date === selectedDate);
    }, [filteredAttendances, selectedDate]);
    
    // 상태 변경 핸들러 - 기존 기록이 있으면 업데이트, 없으면 새로 생성
    const handleStatusChange = useCallback((status) => {
        const today = new Date().toISOString().split('T')[0];
        const now = new Date();
        const timeString = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        
        if (todayAttendance) {
            // 기존 기록 업데이트
            const updates = {
                id: todayAttendance.id,
                status
            };
            
            // 퇴실 상태로 변경 시 checkOutTime 기록
            if (status === 'home') {
                updates.checkOutTime = timeString;
            }
            updateAttendance(updates);
        } else {
            // 새 기록 생성
            const newAttendance = {
                id: Date.now().toString(),
                userId: user.id,
                status,
                date: today,
                checkInTime: timeString,
                checkOutTime: status === 'home' ? timeString : null
            };
            addAttendance(newAttendance);
        }
    }, [user, todayAttendance, addAttendance, updateAttendance]);
    
    // 재실 시간 계산
    const getWorkTimeDisplay = useCallback((attendance) => {
        const minutes = calculateWorkMinutes(attendance, currentTime);
        if (minutes <= 0) return '-';
        const isOngoing = !attendance.checkOutTime;
        return formatWorkTime(minutes, isOngoing);
    }, [currentTime]);
    
    // 시간 포맷 (표시용 - 오전/오후)
    const formatDisplayTime = useCallback((timeStr) => {
        if (!timeStr) return '-';
        try {
            const parts = timeStr.match(/(\d{1,2}):(\d{2})/);
            if (!parts) return timeStr;
            let hour = parseInt(parts[1], 10);
            const min = parts[2];
            const period = hour >= 12 ? '오후' : '오전';
            if (hour > 12) hour -= 12;
            if (hour === 0) hour = 12;
            return `${period} ${String(hour).padStart(2, '0')}:${min}`;
        } catch (e) {
            return timeStr;
        }
    }, []);
    
    // 기록 삭제 핸들러 (admin만 가능)
    const handleDelete = useCallback((attendanceId) => {
        if (user?.role !== Roles.ADMIN) {
            alert('관리자만 출석 기록을 삭제할 수 있습니다.');
            return;
        }
        if (window.confirm('이 출석 기록을 삭제하시겠습니까?')) {
            deleteAttendance(attendanceId);
        }
    }, [user?.role, deleteAttendance]);
    
    // 게스트는 접근 제한
    if (!user || user.role === 'guest') {
        return <GuestRestricted />;
    }
    
    return (
        <div className="min-h-screen py-8 px-4 bg-gray-50 dark:bg-slate-900">
            <div className="max-w-6xl mx-auto">
                {/* 헤더 */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                        <Clock className="text-blue-500" />
                        출석 관리
                    </h1>
                    <p className="mt-2 text-gray-600 dark:text-gray-400">
                        {[Roles.ADMIN, Roles.PROFESSOR].includes(user.role) 
                            ? '멤버들의 출석 현황을 확인하세요'
                            : '재실/퇴실 상태를 체크하고 출석 기록을 확인하세요'}
                    </p>
                </div>
                
                {/* 오늘 출석 체크 (일반 구성원 및 랩장만 표시) */}
                {![Roles.ADMIN, Roles.PROFESSOR].includes(user.role) && (
                    <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg mb-8">
                        <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">
                            오늘의 출석 체크
                        </h2>
                        <div className="flex flex-wrap gap-3">
                            {Object.values(AttendanceStatus).map(status => (
                                <StatusButton key={status} status={status}
                                    currentStatus={todayAttendance?.status} onClick={handleStatusChange}/>
                                ))}
                        </div>
                        
                        {todayAttendance && (
                            <div className="mt-4 p-4 bg-gray-50 dark:bg-slate-700/50 rounded-xl">
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    체크인: {todayAttendance.checkInTime} | 
                                    체크아웃: {todayAttendance.checkOutTime || '-'} | 
                                    재실시간: {getWorkTimeDisplay(todayAttendance)}
                                </p>
                            </div>
                        )}
                    </div>
                )}
                
                {/* 개인 출석 통계 (관리자/교수님은 표시하지 않음) */}
                {![Roles.ADMIN, Roles.PROFESSOR].includes(user.role) && (
                    <div className="mb-8">
                        <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">
                            내 출석 통계
                        </h2>
                        <AttendanceChart attendances={attendances.filter(a => a.userId === user.id)}/>
                    </div>
                )}

                {/* 관리자/교수님/랩장은 모든 멤버의 통계를 확인할 수 있음 (관리자/교수님 출석은 통계에서 제외됨) */}
                {[Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER].includes(user.role) && (
                    <MemberAttendanceStats users={users} attendances={filteredAttendances}/>
                )}
                
                {/* 날짜별 출석 기록 */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg">
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                        <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                            출석 기록
                        </h2>
                        <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)}
                                className="px-4 py-2 rounded-xl border border-gray-300 dark:border-slate-600 
                                            bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"/>
                    </div>
                    
                    {dateAttendances.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-gray-200 dark:border-slate-700">
                                        <th className="text-left py-3 px-4 text-gray-600 dark:text-gray-400 font-medium">이름</th>
                                        <th className="text-left py-3 px-4 text-gray-600 dark:text-gray-400 font-medium">상태</th>
                                        <th className="text-left py-3 px-4 text-gray-600 dark:text-gray-400 font-medium">체크인</th>
                                        <th className="text-left py-3 px-4 text-gray-600 dark:text-gray-400 font-medium">체크아웃</th>
                                        <th className="text-left py-3 px-4 text-gray-600 dark:text-gray-400 font-medium">재실시간</th>
                                        {user.role === Roles.ADMIN && (
                                            <th className="text-left py-3 px-4 text-gray-600 dark:text-gray-400 font-medium">관리</th>
                                        )}
                                    </tr>
                                </thead>
                                <tbody>
                                    {dateAttendances.map(attendance => {
                                        const attendanceUser = users.find(u => u.id === attendance.userId);
                                        return (
                                            <tr key={attendance.id} className="border-b border-gray-100 dark:border-slate-700/50 hover:bg-gray-50 dark:hover:bg-slate-700/30">
                                                <td className="py-3 px-4 text-gray-900 dark:text-white">
                                                    {attendanceUser?.name || '알 수 없음'}
                                                </td>
                                                <td className="py-3 px-4">
                                                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium 
                                                    ${  attendance.status === 'present' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                                        attendance.status === 'class' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                                                        attendance.status === 'out' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' :
                                                        'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400'
                                                    }`}>
                                                        {attendance.status === 'present' && <CheckCircle size={14} />}
                                                        {getAttendanceLabel(attendance.status)}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 text-gray-600 dark:text-gray-400">
                                                    {formatDisplayTime(attendance.checkInTime)}
                                                </td>
                                                <td className="py-3 px-4 text-gray-600 dark:text-gray-400">
                                                    {formatDisplayTime(attendance.checkOutTime)}
                                                </td>
                                                <td className="py-3 px-4 text-gray-600 dark:text-gray-400">
                                                    {getWorkTimeDisplay(attendance)}
                                                </td>
                                                {user.role === Roles.ADMIN && (
                                                    <td className="py-3 px-4">
                                                        <button onClick={() => handleDelete(attendance.id)}
                                                            className="p-2 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                                                            title="삭제">
                                                            <Trash2 size={16}/>
                                                        </button>
                                                    </td>
                                                )}
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                            <Calendar size={48} className="mx-auto mb-4 opacity-50"/>
                            <p>해당 날짜의 출석 기록이 없습니다.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}