// Board.jsx - 게시판 페이지 (7개 게시판 유형, 역할별 권한, 지원서 게시판 포함)
import { useState, useEffect, useMemo, useCallback, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePLLab } from './PLLabContext';
import { canAccessBoard, canWritePost, canEditPost, canDeletePost, canWriteBoard,
            getBoardLabel, BoardTypes, Roles, formatDate,
            canManageApplicationResult, canViewApplicationResult, canViewApplicationContent,
            ApplicationStatus, getApplicationStatusLabel,
            NoticeVisibility, getNoticeVisibilityLabel, canViewNotice } from './utils.jsx';
import { FileText, Plus, Edit, Trash2, X, Eye, MessageSquare, ChevronRight, Lock, 
            CheckCircle, XCircle, Clock, Globe, Users, ClipboardList } from 'lucide-react';

// 게시글 카드 컴포넌트
const PostCard = memo(({ post, author, currentUser, onView, onEdit, onDelete, isApplicationBoard }) => {
    // 지원서 게시판의 경우 특별 처리
    if (isApplicationBoard) {
        const isOwnPost = currentUser?.id === post.authorId;
        const canViewContent = canViewApplicationContent(currentUser?.role);
        const canViewResult = canViewApplicationResult(currentUser?.role);
        
        // 본인 글이 아니고 내용 볼 권한도 없으면 비밀글로 표시
        if (!isOwnPost && !canViewContent) {
            return (
                <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg opacity-75">
                    <div className="flex justify-between items-start mb-3">
                        <span className="text-xs px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-900/30 
                                            text-purple-600 dark:text-purple-400 font-medium">
                            지원서
                        </span>
                        <span className="text-xs text-gray-400">{formatDate(post.createdAt)}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-2">
                        <Lock size={18} />
                        <h3 className="text-lg font-bold">비밀 게시글입니다</h3>
                    </div>
                    
                    <p className="text-sm text-gray-400 dark:text-gray-500 mb-4">
                        작성자 본인만 열람할 수 있습니다.
                    </p>
                    
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-400">***</span>
                    </div>
                </div>
            );
        }
        
        // 볼 수 있는 경우
        const canEdit = isOwnPost; // 본인만 수정 가능
        const canDelete = isOwnPost || currentUser?.role === Roles.ADMIN;
        
        return (
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg hover:shadow-xl 
                            transition-all duration-300 cursor-pointer group"
                onClick={() => onView(post)}>
                <div className="flex justify-between items-start mb-3">
                    <span className="text-xs px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 font-medium">
                        지원서
                    </span>
                    <div className="flex items-center gap-2">
                        {canViewResult && post.applicationStatus && (
                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                                post.applicationStatus === 'accepted' 
                                    ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                                    : post.applicationStatus === 'rejected'
                                    ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                                    : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400'
                            }`}>
                                {getApplicationStatusLabel(post.applicationStatus)}
                            </span>
                        )}
                        <span className="text-xs text-gray-400">{formatDate(post.createdAt)}</span>
                    </div>
                </div>
                
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 group-hover:text-purple-600 
                                dark:group-hover:text-purple-400 transition-colors">
                    {post.title}
                </h3>
                
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                    {post.content}
                </p>
                
                <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                        {isOwnPost ? author?.name : (canViewContent ? author?.name : '***')}
                    </span>
                    
                    <div className="flex items-center gap-3 text-gray-400" onClick={e => e.stopPropagation()}>
                        {(canEdit || canDelete) && (
                            <div className="flex gap-1">
                                {canEdit && (
                                    <button onClick={() => onEdit(post)}
                                            className="p-1.5 hover:bg-purple-50 dark:hover:bg-purple-900/30 
                                                        hover:text-purple-500 rounded-lg transition-colors">
                                        <Edit size={14}/>
                                    </button>
                                )}
                                {canDelete && (
                                    <button onClick={() => onDelete(post.id)}
                                        className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/30 
                                                    hover:text-red-500 rounded-lg transition-colors">
                                        <Trash2 size={14}/>
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }
    
    // 일반 게시판
    const canEdit = canEditPost(currentUser?.role, post.authorId, currentUser?.id);
    const canDelete = canDeletePost(currentUser?.role, post.authorId, currentUser?.id);
    const isNotice = post.boardType === 'notice';
    
    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg hover:shadow-xl 
                        transition-all duration-300 cursor-pointer group"
            onClick={() => onView(post)}>
            <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2">
                    <span className="text-xs px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 
                                        text-blue-600 dark:text-blue-400 font-medium">
                        {getBoardLabel(post.boardType)}
                    </span>
                    {/* 공지사항 공개 범위 표시 */}
                    {isNotice && post.visibility === 'public' && (
                        <span className="text-xs px-2 py-1 rounded-full bg-green-100 dark:bg-green-900/30 
                                            text-green-600 dark:text-green-400">
                            <Globe size={10} className="inline mr-1"/>
                            전체
                        </span>
                    )}
                </div>
                <span className="text-xs text-gray-400">{formatDate(post.createdAt)}</span>
            </div>
            
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 
                            dark:group-hover:text-blue-400 transition-colors">
                {post.title}
            </h3>
            
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                {post.content}
            </p>
            
            <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                    {author?.name || '알 수 없음'}
                </span>
                
                <div className="flex items-center gap-3 text-gray-400" onClick={e => e.stopPropagation()}>
                    <span className="flex items-center gap-1 text-sm">
                        <Eye size={14} />
                        {post.views || 0}
                    </span>
                    
                    {(canEdit || canDelete) && (
                        <div className="flex gap-1">
                            {canEdit && (
                                <button onClick={() => onEdit(post)}
                                    className="p-1.5 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-500 
                                                rounded-lg transition-colors">
                                    <Edit size={14}/>
                                </button>
                            )}
                            {canDelete && (
                                <button onClick={() => onDelete(post.id)}
                                    className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/30 hover:text-red-500 
                                                rounded-lg transition-colors">
                                    <Trash2 size={14}/>
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
});

// 게시글 상세 모달 (댓글 기능 포함)
const PostDetailModal = memo(({ post, author, users, currentUser, onClose, onAddComment, onUpdateApplicationStatus }) => {
    const [commentText, setCommentText] = useState('');
    
    const handleSubmitComment = useCallback((e) => {
        e.preventDefault();
        if (!commentText.trim() || !currentUser) return;
        
        const newComment = {
            id: Date.now().toString(),
            content: commentText.trim(),
            authorId: currentUser.id,
            authorName: currentUser.name,
            createdAt: new Date().toISOString()
        };
        
        onAddComment(post.id, newComment);
        setCommentText('');
    }, [commentText, currentUser, post?.id, onAddComment]);
    
    if (!post) return null;
    
    // 댓글 권한: 게스트는 QnA 게시판에서만 댓글 가능, 나머지는 로그인한 사용자 모두 가능
    const canComment = currentUser && (
        currentUser.role === 'guest' 
            ? post.boardType === 'qna'  // 게스트는 QnA에서만
            : ['admin', 'professor', 'leader', 'member', 'alumni'].includes(currentUser.role)
    );
    const isApplicationBoard = post.boardType === 'application';
    const canManageResult = canManageApplicationResult(currentUser?.role);
    const canViewResult = canViewApplicationResult(currentUser?.role);
    
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-2xl max-h-[80vh] shadow-2xl flex flex-col overflow-hidden"
                onClick={e => e.stopPropagation()}>
                {/* 헤더 영역 (고정) */}
                <div className="flex-shrink-0 p-6 pb-4 border-b border-gray-200 dark:border-slate-700">
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-2">
                            <span className={`text-sm px-3 py-1 rounded-full 
                            ${ isApplicationBoard 
                                    ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400'
                                    : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                            }`}>
                                {getBoardLabel(post.boardType)}
                            </span>
                            {isApplicationBoard && canViewResult && post.applicationStatus && (
                                <span className={`text-sm px-3 py-1 rounded-full font-medium ${
                                    post.applicationStatus === 'accepted' 
                                        ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                                        : post.applicationStatus === 'rejected'
                                        ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                                        : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400'
                                }`}>
                                    {getApplicationStatusLabel(post.applicationStatus)}
                                </span>
                            )}
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg">
                            <X size={20} className="text-gray-500" />
                        </button>
                    </div>
                    
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                        {post.title}
                    </h2>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                        <span>{author?.name || '알 수 없음'}</span>
                        <span>{formatDate(post.createdAt)}</span>
                        <span className="flex items-center gap-1">
                            <Eye size={14} />
                            {post.views || 0}
                        </span>
                    </div>
                </div>
                
                {/* 내용 영역 (스크롤) */}
                <div className="flex-1 overflow-y-auto p-6 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent 
                                [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:rounded-full 
                                dark:[&::-webkit-scrollbar-thumb]:bg-slate-600">
                
                {/* 지원서 전용 필드 표시 */}
                {isApplicationBoard && (
                    <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-4 mb-6 space-y-3">
                        <h3 className="font-bold text-purple-700 dark:text-purple-400 mb-3">지원자 정보</h3>
                        
                        {/* 개인정보 */}
                        <div className="grid grid-cols-2 gap-3 text-sm border-b border-purple-200 dark:border-purple-800 pb-3 mb-3">
                            <div>
                                <span className="text-gray-500 dark:text-gray-400">이름:</span>
                                <span className="ml-2 text-gray-900 dark:text-white font-medium">{author?.name || '-'}</span>
                            </div>
                            <div>
                                <span className="text-gray-500 dark:text-gray-400">학번:</span>
                                <span className="ml-2 text-gray-900 dark:text-white font-medium">{author?.studentId || '-'}</span>
                            </div>
                            <div>
                                <span className="text-gray-500 dark:text-gray-400">학과:</span>
                                <span className="ml-2 text-gray-900 dark:text-white font-medium">{author?.department || '-'}</span>
                            </div>
                            <div>
                                <span className="text-gray-500 dark:text-gray-400">전화번호:</span>
                                <span className="ml-2 text-gray-900 dark:text-white font-medium">{author?.phone || '-'}</span>
                            </div>
                            <div className="col-span-2">
                                <span className="text-gray-500 dark:text-gray-400">이메일:</span>
                                <span className="ml-2 text-gray-900 dark:text-white font-medium">{author?.email || '-'}</span>
                            </div>
                        </div>
                        
                        {/* 지원서 필드 */}
                        <div className="grid grid-cols-2 gap-3 text-sm">
                            {post.lastSemesterGrade && (
                                <div>
                                    <span className="text-gray-500 dark:text-gray-400">직전학기 성적:</span>
                                    <span className="ml-2 text-gray-900 dark:text-white font-medium">{post.lastSemesterGrade}</span>
                                </div>
                            )}
                            {post.totalGPA && (
                                <div>
                                    <span className="text-gray-500 dark:text-gray-400">전체 학점:</span>
                                    <span className="ml-2 text-gray-900 dark:text-white font-medium">{post.totalGPA}</span>
                                </div>
                            )}
                            {post.mbti && (
                                <div>
                                    <span className="text-gray-500 dark:text-gray-400">MBTI:</span>
                                    <span className="ml-2 text-gray-900 dark:text-white font-medium">{post.mbti}</span>
                                </div>
                            )}
                            {post.interestField && (
                                <div>
                                    <span className="text-gray-500 dark:text-gray-400">관심 분야:</span>
                                    <span className="ml-2 text-gray-900 dark:text-white font-medium">{post.interestField}</span>
                                </div>
                            )}
                        </div>
                        {post.githubUrl && (
                            <div className="text-sm">
                                <span className="text-gray-500 dark:text-gray-400">GitHub:</span>
                                <a href={post.githubUrl} target="_blank" rel="noopener noreferrer" className="ml-2 text-blue-600 dark:text-blue-400 hover:underline">
                                    {post.githubUrl}
                                </a>
                            </div>
                        )}
                        {post.motivation && (
                            <div className="text-sm border-t border-purple-200 dark:border-purple-800 pt-3 mt-3">
                                <span className="text-gray-500 dark:text-gray-400 block mb-1">지원 동기:</span>
                                <p className="text-gray-900 dark:text-white whitespace-pre-wrap">{post.motivation}</p>
                            </div>
                        )}
                    </div>
                )}
                
                {/* 일반 게시글 내용 */}
                {!isApplicationBoard && (
                    <div className="prose dark:prose-invert max-w-none mb-8">
                        <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                            {post.content}
                        </p>
                    </div>
                )}
                
                {/* 지원서인 경우 추가 내용 */}
                {isApplicationBoard && post.content && (
                    <div className="prose dark:prose-invert max-w-none mb-8">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">추가 내용</h3>
                        <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                            {post.content}
                        </p>
                    </div>
                )}
                
                {/* 지원서 합격/불합격 처리 버튼 (admin, leader만) */}
                {isApplicationBoard && canManageResult && (
                    <div className="border-t border-gray-200 dark:border-slate-700 pt-6 mb-6">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                            지원서 심사
                        </h3>
                        <div className="flex gap-3">
                            <button
                                onClick={() => onUpdateApplicationStatus(post.id, 'accepted')}
                                className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-medium transition-all duration-300 
                                    ${ post.applicationStatus === 'accepted'
                                        ? 'bg-green-600 text-white shadow-lg'
                                        : 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50'
                                    }`}>
                                <CheckCircle size={20} />
                                합격
                            </button>
                            <button
                                onClick={() => onUpdateApplicationStatus(post.id, 'pending')}
                                className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-medium transition-all duration-300 
                                    ${ post.applicationStatus === 'pending' || !post.applicationStatus
                                        ? 'bg-yellow-600 text-white shadow-lg'
                                        : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-200 dark:hover:bg-yellow-900/50'
                                    }`}>
                                <Clock size={20}/>
                                심사중
                            </button>
                            <button
                                onClick={() => onUpdateApplicationStatus(post.id, 'rejected')}
                                className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-medium transition-all duration-300 
                                    ${ post.applicationStatus === 'rejected'
                                        ? 'bg-red-600 text-white shadow-lg'
                                        : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50'
                                    }`}>
                                <XCircle size={20}/>
                                불합격
                            </button>
                        </div>
                    </div>
                )}
                
                {/* 댓글 섹션 - 지원서 게시판에는 표시 안함 */}
                {!isApplicationBoard && (
                    <div className="border-t border-gray-200 dark:border-slate-700 pt-6">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                            <MessageSquare size={20} />
                            댓글 {post.comments?.length || 0}개
                        </h3>
                        
                        {/* 댓글 목록 */}
                        <div className="space-y-4 mb-6">
                            {post.comments && post.comments.length > 0 ? (
                                post.comments.map(comment => {
                                    const commentAuthor = users.find(u => u.id === comment.authorId);
                                    return (
                                        <div key={comment.id} className="bg-gray-50 dark:bg-slate-700/50 rounded-xl p-4">
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="font-medium text-gray-900 dark:text-white">
                                                    {commentAuthor?.name || comment.authorName || '알 수 없음'}
                                                </span>
                                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                                    {formatDate(comment.createdAt)}
                                                </span>
                                            </div>
                                            <p className="text-gray-700 dark:text-gray-300 text-sm">
                                                {comment.content}
                                            </p>
                                        </div>
                                    );
                                })
                            ) : (
                                <p className="text-gray-500 dark:text-gray-400 text-center py-4">
                                    첫 번째 댓글을 작성해보세요!
                                </p>
                            )}
                        </div>
                        
                        {/* 댓글 입력 */}
                        {canComment ? (
                            <form onSubmit={handleSubmitComment} className="flex gap-3">
                                <input type="text"
                                        value={commentText}
                                        onChange={(e) => setCommentText(e.target.value)}
                                        placeholder="댓글을 입력하세요..."
                                        className="flex-1 px-4 py-3 rounded-xl border border-gray-300 
                                                    dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 
                                                    dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"/>
                                <button type="submit" disabled={!commentText.trim()}
                                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 
                                                text-white font-medium shadow-lg hover:shadow-xl transition-all duration-300 
                                                disabled:opacity-50 disabled:cursor-not-allowed">
                                    등록
                                </button>
                            </form>
                        ) : (
                            <p className="text-center text-gray-500 dark:text-gray-400 py-4 bg-gray-50 dark:bg-slate-700/50 rounded-xl">
                                댓글을 작성하려면 로그인이 필요합니다.
                            </p>
                        )}
                    </div>
                )}
                </div>
            </div>
        </div>
    );
});

// 게시글 작성/수정 모달
const PostFormModal = memo(({ isOpen, onClose, post, boardType, onSave, isApplicationOnly, currentUserRole, currentUser }) => {
    const today = new Date().toISOString().split('T')[0];
    
    // 작성 가능한 게시판 목록 필터링
    const writableBoards = useMemo(() => {
        return Object.entries(BoardTypes).filter(([key, value]) => {
            return canWriteBoard(currentUserRole, value);
        });
    }, [currentUserRole]);
    
    // 기본 게시판 결정: 전달받은 boardType이 작성 가능하면 그것, 아니면 첫번째 작성 가능한 게시판
    const defaultBoardType = useMemo(() => {
        if (post?.boardType) return post.boardType;
        if (boardType && canWriteBoard(currentUserRole, boardType)) return boardType;
        return writableBoards.length > 0 ? writableBoards[0][1] : 'free';
    }, [post, boardType, currentUserRole, writableBoards]);
    
    // 지원서일 경우 제목 자동 생성
    const autoTitle = isApplicationOnly && currentUser 
        ? `${currentUser.name}_${currentUser.studentId}_${today}` 
        : '';
    
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        boardType: 'free',
        visibility: 'members',
        // 지원서 전용 필드
        lastSemesterGrade: '',
        totalGPA: '',
        mbti: '',
        interestField: '',
        githubUrl: '',
        motivation: '',
        privacyAgreed: false
    });
    
    // post prop이 변경될 때 formData 업데이트
    useEffect(() => {
        if (post) {
            setFormData({
                title: post.title || '',
                content: post.content || '',
                boardType: post.boardType || defaultBoardType,
                visibility: post.visibility || 'members',
                lastSemesterGrade: post.lastSemesterGrade || '',
                totalGPA: post.totalGPA || '',
                mbti: post.mbti || '',
                interestField: post.interestField || '',
                githubUrl: post.githubUrl || '',
                motivation: post.motivation || '',
                privacyAgreed: post.privacyAgreed || false
            });
        } else if (isOpen) {
            // 새 글 작성 시 초기화
            const newAutoTitle = isApplicationOnly && currentUser 
                ? `${currentUser.name}_${currentUser.studentId}_${today}` 
                : '';
            setFormData({
                title: newAutoTitle,
                content: '',
                boardType: isApplicationOnly ? 'application' : defaultBoardType,
                visibility: 'members',
                lastSemesterGrade: '',
                totalGPA: '',
                mbti: '',
                interestField: '',
                githubUrl: '',
                motivation: '',
                privacyAgreed: false
            });
        }
    }, [post, isOpen, defaultBoardType, isApplicationOnly, currentUser, today]);
    
    const handleChange = useCallback((e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({ 
            ...prev, 
            [name]: type === 'checkbox' ? checked : value 
        }));
    }, []);
    
    const handleSubmit = useCallback((e) => {
        e.preventDefault();

        // 지원서일 경우 개인정보 동의 필수
        if (isApplicationOnly && !formData.privacyAgreed) {
            alert('개인정보 수집에 동의해주세요.');
            return;
        }
        const saveData = {
            ...post,
            ...formData,
            id: post?.id || Date.now().toString(),
            // 지원서인 경우 boardType 명시적 설정
            boardType: isApplicationOnly ? 'application' : formData.boardType
        };
        // 공지사항이 아니면 visibility 제거
        if (saveData.boardType !== 'notice') {
            delete saveData.visibility;
        }
        onSave(saveData);
        onClose();
    }, [formData, post, onSave, onClose, isApplicationOnly]);
    
    if (!isOpen) return null;
    
    const inputClass = "w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500";
    const readOnlyClass = "w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 cursor-not-allowed";
    
    // 지원서 전용 모달
    if (isApplicationOnly) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
                <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden"
                    onClick={e => e.stopPropagation()}>
                    {/* 상단 고정 영역 */}
                    <div className="flex-shrink-0 p-6 pb-0">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                PL LAB 지원서 작성
                            </h2>
                            <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg">
                                <X size={20} className="text-gray-500" />
                            </button>
                        </div>
                        
                        {/* 안내 메시지 */}
                        <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl mb-4">
                            <p className="text-sm text-purple-600 dark:text-purple-400">
                                <strong>지원서 작성 안내</strong><br/>
                                작성하신 지원서는 본인 및 PL Lab만 열람 가능합니다.
                            </p>
                        </div>
                        
                        {/* 구분선 */}
                        <div className="border-b border-gray-200 dark:border-slate-700"></div>
                    </div>
                    
                    {/* 스크롤 영역 */}
                    <div className="flex-1 overflow-y-auto p-6 pt-4 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent 
                                    [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:rounded-full 
                                    dark:[&::-webkit-scrollbar-thumb]:bg-slate-600">
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* 제목 (자동 생성) */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    제목 <span className="text-xs text-gray-500">(자동 생성)</span>
                                </label>
                                <input type="text" value={formData.title} readOnly className={readOnlyClass}/>
                            </div>
                            
                            {/* 개인정보 (읽기 전용) */}
                            <div className="p-4 bg-gray-50 dark:bg-slate-700/50 rounded-xl space-y-3">
                                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                                    <ClipboardList size={16} className="text-blue-500" />
                                    개인정보 <span className="text-xs text-gray-500">(회원정보에서 수정 가능)</span>
                                </p>
                                <div className="grid grid-cols-2 gap-3 text-sm">
                                    <div>
                                        <span className="text-gray-500 dark:text-gray-400">이름:</span>
                                        <span className="ml-2 text-gray-900 dark:text-white font-medium">{currentUser?.name || '-'}</span>
                                    </div>
                                    <div>
                                        <span className="text-gray-500 dark:text-gray-400">학번:</span>
                                        <span className="ml-2 text-gray-900 dark:text-white font-medium">{currentUser?.studentId || '-'}</span>
                                    </div>
                                    <div>
                                        <span className="text-gray-500 dark:text-gray-400">학과:</span>
                                        <span className="ml-2 text-gray-900 dark:text-white font-medium">{currentUser?.department || '-'}</span>
                                    </div>
                                    <div>
                                        <span className="text-gray-500 dark:text-gray-400">전화번호:</span>
                                        <span className="ml-2 text-gray-900 dark:text-white font-medium">{currentUser?.phone || '-'}</span>
                                    </div>
                                    <div className="col-span-2">
                                        <span className="text-gray-500 dark:text-gray-400">이메일:</span>
                                        <span className="ml-2 text-gray-900 dark:text-white font-medium">{currentUser?.email || '-'}</span>
                                    </div>
                                </div>
                            </div>
                            
                            {/* 성적 정보 */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        지난학기 성적 <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="lastSemesterGrade"
                                        value={formData.lastSemesterGrade}
                                        onChange={handleChange}
                                        required
                                        placeholder="예: 4.0"
                                        className={inputClass}/>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        전체 학점 평균 <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="totalGPA"
                                        value={formData.totalGPA}
                                        onChange={handleChange}
                                        required
                                        placeholder="예: 3.8"
                                        className={inputClass}/>
                                </div>
                            </div>
                            
                            {/* MBTI */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    MBTI <span className="text-red-500">*</span>
                                </label>
                                <input type="text" name="mbti" value={formData.mbti} onChange={handleChange} required
                                    placeholder="예: INTJ" maxLength={4} className={inputClass}/>
                            </div>
                            
                            {/* 관심분야 */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    관심분야 <span className="text-red-500">*</span>
                                </label>
                                <input type="text" name="interestField" value={formData.interestField} onChange={handleChange}
                                    required placeholder="예: 웹개발, AI, 데이터분석 등" className={inputClass}/>
                            </div>
                            
                            {/* GitHub URL */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    GitHub 주소
                                </label>
                                <input type="url" name="githubUrl" value={formData.githubUrl} onChange={handleChange}
                                    placeholder="https://github.com/username" className={inputClass}/>
                            </div>
                            
                            {/* 자기소개 및 지원동기, 포부 */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    자기소개 및 지원 동기, 포부 <span className="text-red-500">*</span>
                                </label>
                                <textarea name="motivation" value={formData.motivation} onChange={handleChange} required rows={8}
                                    placeholder="자신을 소개하고, PL LAB에 지원하는 동기와 앞으로의 포부를 자유롭게 작성해주세요."
                                    className={`${inputClass} resize-none`}/>
                            </div>
                            
                            {/* 개인정보 수집 동의 */}
                            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl">
                                <label className="flex items-start gap-3 cursor-pointer">
                                    <input type="checkbox" name="privacyAgreed" checked={formData.privacyAgreed} onChange={handleChange}
                                        className="mt-1 w-5 h-5 rounded border-gray-300 text-purple-600 focus:ring-purple-500"/>
                                    <div>
                                        <p className="font-medium text-gray-900 dark:text-white">
                                            개인정보 수집 및 이용 동의 <span className="text-red-500">*</span>
                                        </p>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                            연구실 지원을 위해 위 개인정보(이름, 학번, 학과, 전화번호, 이메일, 성적 등)를 수집하며, 
                                            PL LAB 지원 목적으로만 사용됩니다. 수집된 정보는 PL LAB에서 안전하게 관리합니다!
                                        </p>
                                    </div>
                                </label>
                            </div>
                            
                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={onClose}
                                    className="flex-1 py-3 px-4 rounded-xl border border-gray-300 dark:border-slate-600 
                                                text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 
                                                dark:hover:bg-slate-700 transition-colors">
                                    취소
                                </button>
                                <button type="submit" disabled={!formData.privacyAgreed}
                                    className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-purple-500 
                                                text-white font-medium shadow-lg hover:shadow-xl transition-all duration-300 
                                                disabled:opacity-50 disabled:cursor-not-allowed">
                                    지원서 제출
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        );
    }
    
    // 일반 게시판 모달
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-2xl shadow-2xl max-h-[90vh] 
                            overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent 
                            [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:rounded-full 
                            dark:[&::-webkit-scrollbar-thumb]:bg-slate-600"
                onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                        {post ? '게시글 수정' : '새 게시글'}
                    </h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg">
                        <X size={20} className="text-gray-500" />
                    </button>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* 일반 게시판 선택 */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            게시판
                        </label>
                        <select name="boardType" value={formData.boardType} onChange={handleChange} className={inputClass}>
                            {writableBoards.map(([key, value]) => (
                                <option key={value} value={value}>
                                    {getBoardLabel(value)}
                                </option>
                            ))}
                        </select>
                    </div>
                    
                    {/* 공지사항 공개 범위 설정 */}
                    {formData.boardType === 'notice' && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                공개 범위
                            </label>
                            <div className="flex gap-3">
                                <label className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-xl 
                                                    border-2 cursor-pointer transition-all 
                                ${ formData.visibility === 'members' 
                                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' 
                                        : 'border-gray-300 dark:border-slate-600 hover:border-gray-400' 
                                }`}>
                                    <input type="radio" name="visibility" value="members" checked={formData.visibility === 'members'}
                                        onChange={handleChange} className="hidden"/>
                                    <Users size={18}/>
                                    <span className="font-medium">멤버 이상</span>
                                </label>
                                <label className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border-2 
                                                    cursor-pointer transition-all 
                                ${ formData.visibility === 'public' 
                                        ? 'border-green-500 bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400' 
                                        : 'border-gray-300 dark:border-slate-600 hover:border-gray-400'
                                }`}>
                                    <input type="radio" name="visibility" value="public" checked={formData.visibility === 'public'}
                                        onChange={handleChange} className="hidden"/>
                                    <Globe size={18}/>
                                    <span className="font-medium">전체 공개</span>
                                </label>
                            </div>
                            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                                {formData.visibility === 'public' 
                                    ? '비로그인 사용자와 게스트도 볼 수 있습니다.'
                                    : '멤버 이상만 볼 수 있습니다. (비로그인, 게스트 제외)'}
                            </p>
                        </div>
                    )}
                    
                    {/* 일반 게시판 폼 */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            제목
                        </label>
                        <input type="text" name="title" value={formData.title} onChange={handleChange}
                            required className={inputClass}/>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            내용
                        </label>
                        <textarea name="content" value={formData.content} onChange={handleChange}
                            required rows={8} className={`${inputClass} resize-none`}/>
                    </div>
                    
                    <div className="flex gap-3 pt-4">
                        <button type="button" onClick={onClose}
                            className="flex-1 py-3 px-4 rounded-xl border border-gray-300 dark:border-slate-600 
                                        text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 
                                        dark:hover:bg-slate-700 transition-colors">
                            취소
                        </button>
                        <button type="submit" className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 
                                                            text-white font-medium shadow-lg hover:shadow-xl transition-all duration-300">
                            {post ? '수정' : '등록'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
});

// 메인 게시판 페이지
export default function Board() {
    const navigate = useNavigate();
    const { user, users, posts, addPost, updatePost, deletePost, addComment } = usePLLab();
    const [selectedBoard, setSelectedBoard] = useState('all');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingPost, setEditingPost] = useState(null);
    const [viewingPost, setViewingPost] = useState(null);
    
    // 현재 지원서 게시판 선택 여부
    const isApplicationBoard = selectedBoard === 'application';
    
    // 접근 가능한 게시판 목록
    const accessibleBoards = useMemo(() => {
        return Object.values(BoardTypes).filter(boardType => {
            if (boardType === 'application') return false; // 지원서는 마지막에 별도 추가
            return canAccessBoard(user?.role, boardType);
        });
    }, [user]);
    
    // 글쓰기 권한 (일반 게시판)
    const canWrite = useMemo(() => canWritePost(user?.role), [user]);
    
    // 지원서 작성 권한 (guest)
    const canWriteApplication = useMemo(() => user?.role === Roles.GUEST, [user]);
    
    // 지원서 접근 권한 (로그인한 사용자)
    const canAccessApplication = useMemo(() => {
        return user && canAccessBoard(user.role, 'application');
    }, [user]);
    
    // 필터링된 게시글
    const filteredPosts = useMemo(() => {
        // 지원서 게시판인 경우 특별 처리
        if (isApplicationBoard) {
            const applicationPosts = posts.filter(p => p.boardType === 'application');
            
            // guest는 본인 글만 보임
            if (user?.role === Roles.GUEST) {
                return applicationPosts.filter(p => p.authorId === user.id)
                    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            }
            
            // admin, professor, leader, member는 전체 볼 수 있음
            if (canViewApplicationContent(user?.role)) {
                return applicationPosts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            }
            return [];
        }
        
        // 일반 게시판
        let filtered = posts.filter(p => {
            if (p.boardType === 'application') return false; // 지원서는 별도 탭에서 처리
            
            // 공지사항의 경우 visibility 체크
            if (p.boardType === 'notice') {
                return canViewNotice(user?.role, p.visibility || 'members');
            }
            return canAccessBoard(user?.role, p.boardType);
        });
        
        if (selectedBoard !== 'all') {
            filtered = filtered.filter(p => p.boardType === selectedBoard);
        }
        
        // 최신순 정렬
        return filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }, [posts, user, selectedBoard, isApplicationBoard]);
    
    const handleView = useCallback((post) => {
        // 조회수 증가
        updatePost({ ...post, views: (post.views || 0) + 1 });
        setViewingPost(post);
    }, [updatePost]);
    
    const handleEdit = useCallback((post) => {
        setEditingPost(post);
        setIsFormOpen(true);
    }, []);
    
    const handleDelete = useCallback(async (id) => {
        if (confirm('정말 삭제하시겠습니까?')) {
            await deletePost(id);
        }
    }, [deletePost]);
    
    const handleSave = useCallback(async (postData) => {
        if (editingPost) {
            await updatePost(postData);
        } else {
            const newPost = {
                ...postData,
                authorId: user.id,
                createdAt: new Date().toISOString(),
                views: 0,
                comments: []
            };
            
            // 지원서인 경우 applicationStatus 추가
            if (postData.boardType === 'application') {
                newPost.applicationStatus = 'pending';
            }
            await addPost(newPost);
        }
        setEditingPost(null);
    }, [editingPost, user, addPost, updatePost]);
    
    const handleUpdateApplicationStatus = useCallback(async (postId, status) => {
        const post = posts.find(p => p.id === postId);
        if (post) {
            await updatePost({ ...post, applicationStatus: status });
            setViewingPost(prev => prev ? { ...prev, applicationStatus: status } : null);
        }
    }, [posts, updatePost]);
    
    return (
        <div className="min-h-screen py-8 px-4 bg-gray-50 dark:bg-slate-900">
            <div className="max-w-6xl mx-auto">
                {/* 헤더 */}
                <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                            <FileText className="text-blue-500" />
                            게시판
                        </h1>
                        <p className="mt-2 text-gray-600 dark:text-gray-400">
                            공지사항 및 자료를 확인하세요
                        </p>
                    </div>
                    
                    {/* 글쓰기 버튼 */}
                    {isApplicationBoard ? (
                        // 지원서 게시판에서는 guest만 글쓰기 가능
                        canWriteApplication && (
                            <button onClick={() => setIsFormOpen(true)}
                                className="flex items-center gap-2 px-6 py-3 rounded-xl 
                                            bg-gradient-to-r from-purple-600 to-purple-500 text-white 
                                            font-medium shadow-lg hover:shadow-xl transition-all duration-300 
                                            hover:-translate-y-0.5">
                                <Plus size={20} />
                                지원서 작성
                            </button>
                        )
                    ) : (

                        // 일반 게시판
                        canWrite && (
                            <button onClick={() => setIsFormOpen(true)}
                                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r 
                                            from-blue-600 to-blue-500 text-white font-medium shadow-lg hover:shadow-xl 
                                            transition-all duration-300 hover:-translate-y-0.5">
                                <Plus size={20} />
                                글쓰기
                            </button>
                        )
                    )}
                </div>
                
                {/* 게시판 탭 */}
                <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                    <button onClick={() => setSelectedBoard('all')}
                        className={`px-4 py-2 rounded-xl font-medium whitespace-nowrap transition-all duration-300 
                            ${ selectedBoard === 'all'
                                ? 'bg-blue-600 text-white'
                                : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700'
                            }`}>
                    전체
                    </button>
                    {accessibleBoards.map(boardType => (
                        <button key={boardType} onClick={() => setSelectedBoard(boardType)}
                            className={`px-4 py-2 rounded-xl font-medium whitespace-nowrap transition-all duration-300 
                                ${ selectedBoard === boardType
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700'
                                }`}>
                            {getBoardLabel(boardType)}
                        </button>
                    ))}
                    
                    {/* 지원서 탭 */}
                    <button
                        onClick={() => setSelectedBoard('application')}
                        className={`px-4 py-2 rounded-xl font-medium whitespace-nowrap transition-all duration-300 
                            ${ selectedBoard === 'application'
                                ? 'bg-purple-600 text-white'
                                : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700'
                            }`}>
                        지원서
                    </button>
                </div>
                
                {/* 지원서 게시판 - 비로그인 사용자 안내 */}
                {isApplicationBoard && !user && (
                    <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-2xl">
                        <FileText size={48} className="mx-auto mb-4 text-purple-400" />
                        <p className="text-gray-900 dark:text-white font-bold text-xl mb-2">PL LAB 지원서</p>
                        <p className="text-gray-500 dark:text-gray-400 mb-6">
                            PL LAB에 지원하고 싶으신가요?<br />
                            로그인 후 지원서를 작성할 수 있습니다.
                        </p>
                        <button onClick={() => navigate('/pllab/login')}
                            className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-purple-500 
                                        text-white font-medium shadow-lg hover:shadow-xl transition-all duration-300">
                            로그인 후 작성 가능합니다
                        </button>
                    </div>
                )}
                
                {/* 지원서 게시판 - 로그인한 사용자 */}
                {isApplicationBoard && user && (
                    <>
                        {/* guest가 아닌 사용자에게 안내 메시지 */}
                        {user.role !== Roles.GUEST && canViewApplicationContent(user.role) && (
                            <div className="mb-6 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
                                <p className="text-sm text-purple-600 dark:text-purple-400">
                                    <strong>지원서 심사 안내</strong><br />
                                    {canManageApplicationResult(user.role) 
                                        ? '지원서를 클릭하여 합격/불합격 처리를 할 수 있습니다.'
                                        : '지원서를 열람할 수 있습니다. 심사 결과 변경은 교수님 또는 랩장만 가능합니다.'}
                                </p>
                            </div>
                        )}
                        
                        {/* guest 사용자 안내 */}
                        {user.role === Roles.GUEST && (
                            <div className="mb-6 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
                                <p className="text-sm text-purple-600 dark:text-purple-400">
                                    <strong>지원서 작성 안내</strong><br />
                                    작성하신 지원서는 본인 및 PL Lab만 열람 가능합니다.
                                </p>
                            </div>
                        )}
                        
                        {/* 게시글 목록 */}
                        {filteredPosts.length > 0 ? (
                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {filteredPosts.map(post => {
                                    const author = users.find(u => u.id === post.authorId);
                                    return (
                                        <PostCard key={post.id} post={post} author={author} currentUser={user} onView={handleView}
                                            onEdit={handleEdit} onDelete={handleDelete} isApplicationBoard={true}/>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-2xl">
                                <FileText size={48} className="mx-auto mb-4 text-purple-400" />
                                <p className="text-gray-500 dark:text-gray-400">
                                    {user.role === Roles.GUEST 
                                        ? '작성한 지원서가 없습니다. 지원서를 작성해보세요!'
                                        : '접수된 지원서가 없습니다.'}
                                </p>
                            </div>
                        )}
                    </>
                )}
                
                {/* 일반 게시판 - 게시글 목록 */}
                {!isApplicationBoard && (
                    <>
                        {filteredPosts.length > 0 ? (
                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {filteredPosts.map(post => {
                                    const author = users.find(u => u.id === post.authorId);
                                    return (
                                        <PostCard key={post.id} post={post} author={author} currentUser={user} onView={handleView}
                                            onEdit={handleEdit} onDelete={handleDelete} isApplicationBoard={false}/>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-2xl">
                                <FileText size={48} className="mx-auto mb-4 text-gray-400" />
                                <p className="text-gray-500 dark:text-gray-400">게시글이 없습니다.</p>
                            </div>
                        )}
                    </>
                )}
                
                {/* 게시글 상세 모달 */}
                {viewingPost && (
                    <PostDetailModal post={viewingPost} author={users.find(u => u.id === viewingPost.authorId)} users={users}
                        currentUser={user} onClose={() => setViewingPost(null)} onAddComment={(postId, comment) => {
                            addComment(postId, comment);
                            // 현재 보고 있는 게시글의 댓글 목록 업데이트
                            setViewingPost(prev => ({
                                ...prev,
                                comments: [...(prev.comments || []), comment]
                            }));
                        }}
                        onUpdateApplicationStatus={handleUpdateApplicationStatus}/>
                )}
                
                {/* 글쓰기/수정 모달 */}
                <PostFormModal isOpen={isFormOpen} onClose={() => { setIsFormOpen(false); setEditingPost(null); }}
                    post={editingPost} boardType={isApplicationBoard ? 'application' : (selectedBoard !== 'all' ? selectedBoard : 'notice')}
                    onSave={handleSave} isApplicationOnly={isApplicationBoard} currentUserRole={user?.role} currentUser={user}/>
            </div>
        </div>
    );
}