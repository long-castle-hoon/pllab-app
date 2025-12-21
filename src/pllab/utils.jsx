// utils.jsx - 유틸리티 함수 모음
import { useState, useEffect } from 'react';

// SHA-256 비밀번호 해싱
export async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// 역할 관련 함수
export const Roles = {
    ADMIN: 'admin',
    PROFESSOR: 'professor',
    LEADER: 'leader',
    MEMBER: 'member',
    VACATION: 'vacation',
    ALUMNI: 'alumni',
    GUEST: 'guest'
};

// 역할 그룹 상수
export const MemberRoles = [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI];
export const ManagerRoles = [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER];
export const LabMemberRoles = [Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI]; // 랩원급 (교수/관리자 제외)

// 현재 시간 훅 (1분마다 업데이트) - 출석 시간 계산용
export function useCurrentTime(intervalMs = 60000) {
    const [currentTime, setCurrentTime] = useState(new Date());
    
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentTime(new Date());
        }, intervalMs);
        return () => clearInterval(interval);
    }, [intervalMs]);
    
    return currentTime;
}

// 출석 시간 계산 함수 (분 단위 반환)
export function calculateWorkMinutes(attendance, currentTime = new Date()) {
    if (!attendance?.checkInTime) return 0;
    
    try {
        const inParts = attendance.checkInTime.match(/(\d{1,2}):(\d{2})/);
        if (!inParts) return 0;
        const inHour = parseInt(inParts[1], 10);
        const inMin = parseInt(inParts[2], 10);
        const inMinutes = inHour * 60 + inMin;
        let outMinutes;
        const today = new Date().toISOString().split('T')[0];
        
        // 퇴실 안했고 오늘 기록이면 현재 시간까지 계산
        if (!attendance.checkOutTime && attendance.date === today) {
            outMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();
        } else if (attendance.checkOutTime) {
            const outParts = attendance.checkOutTime.match(/(\d{1,2}):(\d{2})/);
            if (!outParts) return 0;
            outMinutes = parseInt(outParts[1], 10) * 60 + parseInt(outParts[2], 10);
        } else {
            return 0;
        }
        
        let diff = outMinutes - inMinutes;
        if (diff < 0) diff += 24 * 60; // 자정 넘김 처리
        return diff;
    } catch (e) {
        return 0;
    }
}

// 시간 포맷팅 함수 (분 -> 시간/분 문자열)
export function formatWorkTime(minutes, showOngoing = false) {
    if (minutes <= 0) return '-';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const timeStr = hours > 0 ? `${hours}시간 ${mins}분` : `${mins}분`;
    return showOngoing ? `${timeStr} (진행 중)` : timeStr;
}

// 역할 한글 변환
export function getRoleLabel(role) {
    const labels = {
        admin: '관리자',
        professor: '교수님',
        leader: '랩장',
        member: '랩원',
        vacation: '휴학생',
        alumni: '졸업생',
        guest: '게스트'
    };
    return labels[role] || '알 수 없음';
}

// 역할 변경 권한 체크
export function canChangeRole(changerRole, targetCurrentRole, targetNewRole, changerId, targetId) {
    // 본인 역할 변경 불가
    if (changerId === targetId) {
        return false;
    }
    
    // 교수님 역할로 변경 불가 (교수님은 고정)
    if (targetNewRole === Roles.PROFESSOR) {
        return false;
    }
    
    // 교수님의 역할은 누구도 변경 불가
    if (targetCurrentRole === Roles.PROFESSOR) {
        return false;
    }
    
    if (changerRole === Roles.ADMIN) {
        // 관리자는 다른 사람을 관리자로 만들 수 없음
        if (targetNewRole === Roles.ADMIN) {
            return false;
        }
        // 관리자 역할은 위임 불가
        if (targetCurrentRole === Roles.ADMIN) {
            return false;
        }
        return true;
    }
    if (changerRole === Roles.PROFESSOR) {
        // professor는 admin 제외 모든 역할 변경 가능 (단, professor 역할로 변경은 불가)
        return targetNewRole !== Roles.ADMIN && targetCurrentRole !== Roles.ADMIN;
    }
    if (changerRole === Roles.LEADER) {
        // leader는 admin, professor 제외
        const allowed = [Roles.GUEST, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI, Roles.LEADER];
        return allowed.includes(targetNewRole) && 
               targetCurrentRole !== Roles.ADMIN && 
               targetCurrentRole !== Roles.PROFESSOR;
    }
    return false;
}

// 출석 상태 관련
export const AttendanceStatus = {
    PRESENT: 'present',
    CLASS: 'class',
    HOME: 'home',
    OUT: 'out'
};

export function getAttendanceLabel(status) {
    const labels = {
        present: '재실',
        class: '수업',
        home: '퇴실',
        out: '외출'
    };
    return labels[status] || '알 수 없음';
}

// 장비 상태 관련
export const EquipmentStatus = {
    AVAILABLE: 'available',
    BORROWED: 'borrowed',
    MAINTENANCE: 'maintenance',
    BROKEN: 'broken'
};

export const EquipmentCategory = {
    DESKTOP: 'desktop',
    MONITOR: 'monitor',
    LAPTOP: 'laptop',
    KEYBOARD: 'keyboard',
    MOUSE: 'mouse',
    SERVER: 'server',
    BOOK: 'book'
};

export function getEquipmentStatusLabel(status) {
    const labels = {
        available: '대여가능',
        borrowed: '대여중',
        maintenance: '점검중',
        broken: '고장'
    };
    return labels[status] || '알 수 없음';
}

export function getEquipmentCategoryLabel(category) {
    const labels = {
        desktop: '데스크톱',
        monitor: '모니터',
        laptop: '노트북',
        keyboard: '키보드',
        mouse: '마우스',
        server: '서버',
        book: '도서'
    };
    return labels[category] || '알 수 없음';
}

// 프로젝트 상태 관련
export const ProjectStatus = {
    PLANNING: 'planning',
    IN_PROGRESS: 'in-progress',
    COMPLETED: 'completed',
    PAUSED: 'paused'
};

export function getProjectStatusLabel(status) {
    const labels = {
        planning: '계획중',
        'in-progress': '진행중',
        completed: '완료',
        paused: '일시중지'
    };
    return labels[status] || '알 수 없음';
}

// 게시판 관련
export const BoardTypes = {
    NOTICE: 'notice',
    FREE: 'free',
    ARCHIVE: 'archive',
    EXAMBANK: 'exambank',
    SEMINAR: 'seminar',
    QNA: 'qna',
    APPLICATION: 'application'
};

export function getBoardLabel(type) {
    const labels = {
        notice: '공지사항',
        free: '자유게시판',
        archive: '자료실',
        exambank: '족보',
        seminar: '세미나자료',
        qna: 'Q&A',
        application: '지원서'
    };
    return labels[type] || '알 수 없음';
}

// 공지사항 공개 범위
export const NoticeVisibility = {
    PUBLIC: 'public',      // 모두 공개 (비로그인, 게스트 포함)
    MEMBERS_ONLY: 'members' // 멤버 이상만
};

export function getNoticeVisibilityLabel(visibility) {
    const labels = {
        public: '전체 공개',
        members: '멤버 이상'
    };
    return labels[visibility] || '멤버 이상';
}

// 공지사항 열람 가능 여부 (공개 설정에 따라)
export function canViewNotice(role, visibility) {
    if (visibility === NoticeVisibility.PUBLIC) {
        return true; // 모두 볼 수 있음
    }
    // 멤버 이상만
    return MemberRoles.includes(role);
}

// 게시판 접근 권한 체크 (Board.jsx용)
// 탭이 보이는지 여부
export function canAccessBoard(role, boardType) {
    // undefined를 null로 정규화 (비로그인 사용자)
    const normalizedRole = role === undefined ? null : role;
    
    const permissions = {
        notice: [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI, Roles.GUEST, null], // 탭은 모두 보임 (글은 visibility로 제한)
        free: [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI], // 멤버 이상만
        archive: [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI], // 멤버 이상만
        exambank: [Roles.ADMIN, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI], // 멤버 이상만 (교수님 제외)
        seminar: [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI], // 멤버 이상만
        qna: [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI, Roles.GUEST, null], // 모두 가능
        application: [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER, Roles.GUEST, null] // 탭은 모두 보임
    };
    return permissions[boardType]?.includes(normalizedRole) || false;
}

// 게시판 열람 권한 체크 (내용을 볼 수 있는지)
export function canViewBoard(role, boardType) {
    // undefined를 null로 정규화 (비로그인 사용자)
    const normalizedRole = role === undefined ? null : role;
    
    const permissions = {
        notice: [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI, Roles.GUEST, null], // 글 열람은 visibility로 제한
        free: [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI], // 멤버 이상만
        archive: [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI], // 멤버 이상만
        exambank: [Roles.ADMIN, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI], // 멤버 이상만 (교수님 제외)
        seminar: [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI], // 멤버 이상만
        qna: [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI, Roles.GUEST, null], // 모두 가능
        application: [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER, Roles.GUEST] // 로그인 필요 (비로그인 제외)
    };
    return permissions[boardType]?.includes(normalizedRole) || false;
}

// 게시판 작성 권한 체크
export function canWriteBoard(role, boardType) {
    if (!role) return false; // 비로그인은 작성 불가 (qna 제외)
    
    const permissions = {
        notice: [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER],
        free: [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI],
        archive: [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI],
        exambank: [Roles.ADMIN, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI], // 교수님 제외
        seminar: [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI],
        qna: [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI, Roles.GUEST],
        application: [Roles.GUEST] // 게스트만 작성 가능
    };
    return permissions[boardType]?.includes(role) || false;
}

// 게시판 작성 권한 체크 (Board.jsx용)
export function canWritePost(role) {
    if (!role) return false;
    return MemberRoles.includes(role);
}

// 게시글 수정 권한 체크
export function canEditPost(userRole, authorId, currentUserId) {
    // 본인 글이면 수정 가능
    if (authorId === currentUserId) return true;
    // admin, professor, leader는 모든 글 수정 가능
    if (ManagerRoles.includes(userRole)) return true;
    return false;
}

// 게시글 삭제 권한 체크
export function canDeletePost(userRole, authorId, currentUserId) {
    // 본인 글이면 삭제 가능
    if (authorId === currentUserId) return true;
    // admin, professor, leader는 모든 글 삭제 가능
    if (ManagerRoles.includes(userRole)) return true;
    return false;
}

// 지원서 관련 권한
export const ApplicationStatus = {
    PENDING: 'pending',
    ACCEPTED: 'accepted',
    REJECTED: 'rejected'
};

export function getApplicationStatusLabel(status) {
    const labels = {
        pending: '심사중',
        accepted: '합격',
        rejected: '불합격'
    };
    return labels[status] || '심사중';
}

// 지원서 결과 조정 권한 (합격/불합격)
export function canManageApplicationResult(role) {
    return ManagerRoles.includes(role);
}

// 지원서 결과 조회 권한
export function canViewApplicationResult(role) {
    return [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER].includes(role);
}

// 지원서 내용 열람 권한 (본인 것 제외)
export function canViewApplicationContent(role) {
    return [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER].includes(role);
}

// 페이지 접근 권한 체크
export function canAccessPage(role, page) {
    const permissions = {
        home: [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI, Roles.GUEST, null],
        login: [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI, Roles.GUEST, null],
        join: [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI, Roles.GUEST, null],
        attendance: [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER],
        seminar: [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI],
        equipment: [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI, Roles.GUEST, null], // 열람은 모두
        board: [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI, Roles.GUEST, null],
        project: [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI, Roles.GUEST, null], // 열람은 모두
        memberManagement: [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI],
        info: [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI, Roles.GUEST]
    };
    return permissions[page]?.includes(role) || false;
}

// 장비 대여 권한 체크
export function canBorrowEquipment(role) {
    return MemberRoles.includes(role);
}

// 장비 반납 권한 체크
export function canReturnEquipment(role, borrowerId, currentUserId) {
    // 본인이 빌린 장비
    if (borrowerId === currentUserId) return true;
    // admin, professor, leader는 대신 반납 가능
    if (ManagerRoles.includes(role)) return true;
    return false;
}

// 장비 반납 시 확인 필요 여부 (본인이 아닌 관리자급)
export function needsReturnConfirmation(role, borrowerId, currentUserId) {
    // 본인이 아니고 관리자급이면 확인 필요
    if (borrowerId !== currentUserId && ManagerRoles.includes(role)) {
        return true;
    }
    return false;
}

// 장비 등록/수정/삭제 권한
export function canManageEquipment(role) {
    return [Roles.ADMIN, Roles.LEADER].includes(role);
}

// 프로젝트 생성 권한
export function canCreateProject(role) {
    return [Roles.ADMIN, Roles.LEADER, Roles.MEMBER, Roles.VACATION, Roles.ALUMNI].includes(role);
}

// 프로젝트 수정 권한 (프로젝트 멤버)
export function canEditProject(role, memberIds, currentUserId) {
    // 프로젝트 멤버면 수정 가능
    if (memberIds?.includes(currentUserId)) return true;
    // admin, leader
    if ([Roles.ADMIN, Roles.LEADER].includes(role)) return true;
    return false;
}

// 프로젝트 관리 권한
export function canManageProject(role) {
    // admin, professor, leader만 프로젝트 관리 가능
    return ManagerRoles.includes(role);
}

// 프로젝트 삭제 권한 (생성자 또는 관리자급)
export function canDeleteProject(role, creatorId, currentUserId) {
    // 본인이 생성한 프로젝트면 삭제 가능
    if (creatorId === currentUserId) return true;
    // admin, professor, leader는 모든 프로젝트 삭제 가능
    if (ManagerRoles.includes(role)) return true;
    return false;
}

// 날짜 포맷
export function formatDate(date) {
    if (!date) return '';
    const d = date instanceof Date ? date : new Date(date);
    return d.toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    });
}

export function formatDateTime(date) {
    if (!date) return '';
    const d = date instanceof Date ? date : new Date(date);
    return d.toLocaleString('ko-KR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

export function formatTime(date) {
    if (!date) return '';
    const d = date instanceof Date ? date : new Date(date);
    return d.toLocaleTimeString('ko-KR', {
        hour: '2-digit',
        minute: '2-digit'
    });
}