// PLLabContext.jsx - Context + useReducer 전역 상태 관리 + Firebase 연동
import { createContext, useContext, useReducer, useEffect, useState, useRef, useCallback, useMemo } from "react";
import { db } from "./firebase-config";
import { collection, onSnapshot, addDoc, deleteDoc, doc, setDoc } from "firebase/firestore";

// 초기 상태
const initialState = {
    // 인증 상태
    user: null,
    isAuthenticated: false,
    
    // 테마 상태
    darkMode: false,
    
    // 로딩 상태
    loading: true,
    
    // 에러 상태
    error: null,
    
    // Firebase에서 로드될 데이터
    users: [],
    attendances: [],
    seminars: [],
    equipments: [],
    posts: [],
    projects: [],
};

// Reducer 함수
function pllabReducer(state, action) {
    switch (action.type) {
        // 인증 관련
        case 'LOGIN':
            return { ...state, user: action.payload, isAuthenticated: true, error: null };
        case 'LOGOUT':
            return { ...state, user: null, isAuthenticated: false };
        case 'UPDATE_CURRENT_USER':
            return { ...state, user: { ...state.user, ...action.payload } };
        
        // 테마
        case 'TOGGLE_DARK_MODE':
            return { ...state, darkMode: !state.darkMode };
        case 'SET_DARK_MODE':
            return { ...state, darkMode: action.payload };
        
        // 로딩
        case 'SET_LOADING':
            return { ...state, loading: action.payload };
        
        // 에러 상태
        case 'SET_ERROR':
            return { ...state, error: action.payload };
        case 'CLEAR_ERROR':
            return { ...state, error: null };
        
        // Firebase 데이터 동기화
        case 'SET_USERS':
            return { ...state, users: action.payload };
        case 'SET_POSTS':
            return { ...state, posts: action.payload };
        case 'SET_EQUIPMENTS':
            return { ...state, equipments: action.payload };
        case 'SET_PROJECTS':
            return { ...state, projects: action.payload };
        case 'SET_SEMINARS':
            return { ...state, seminars: action.payload };
        case 'SET_ATTENDANCES':
            return { ...state, attendances: action.payload };
        
        default:
            return state;
    }
}

// Context 생성
const PLLabContext = createContext();

// Provider 컴포넌트
export function PLLabProvider({ children }) {
    const [state, dispatch] = useReducer(pllabReducer, initialState);
    const [initialized, setInitialized] = useState(false);
    const [loginRestored, setLoginRestored] = useState(false);
    const loginRestoredRef = useRef(false);
    
    // 에러 처리 헬퍼 함수
    const setError = useCallback((error, context = '') => {
        const errorMessage = error?.message || String(error);
        console.error(`[실패] ${context}:`, errorMessage);
        dispatch({ type: 'SET_ERROR', payload: { message: errorMessage, context } });
    }, []);
    const clearError = useCallback(() => {
        dispatch({ type: 'CLEAR_ERROR' });
    }, []);
    
    // Firebase 실시간 리스너 설정
    useEffect(() => {
        // Firebase 연결 준비 완료
        setInitialized(true);
    }, []);
    
    useEffect(() => {
        if (!initialized) return;
        console.log('[Firebase] 실시간 리스너 설정...');
        
        // Users 리스너
        const unsubUsers = onSnapshot(
            collection(db, 'users'), 
            (snapshot) => {
                const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                dispatch({ type: 'SET_USERS', payload: data });
                
                // 로그인 복원은 한 번만 실행
                if (!loginRestoredRef.current) {
                    const savedUserId = sessionStorage.getItem('pllab-session-id');
                    if (savedUserId) {
                        const currentUser = data.find(u => u.id === savedUserId);
                        if (currentUser) {
                            dispatch({ type: 'LOGIN', payload: currentUser });
                        } else {
                            sessionStorage.removeItem('pllab-session-id');
                        }
                    }
                    loginRestoredRef.current = true;
                    setLoginRestored(true);
                }
            },
            (error) => setError(error, 'Users 리스너')
        );
        
        // Posts 리스너
        const unsubPosts = onSnapshot(
            collection(db, 'posts'), 
            (snapshot) => {
                const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                dispatch({ type: 'SET_POSTS', payload: data });
            },
            (error) => setError(error, 'Posts 리스너')
        );
        
        // Equipments 리스너
        const unsubEquipments = onSnapshot(
            collection(db, 'equipments'), 
            (snapshot) => {
                const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                dispatch({ type: 'SET_EQUIPMENTS', payload: data });
            },
            (error) => setError(error, 'Equipments 리스너')
        );
        
        // Projects 리스너
        const unsubProjects = onSnapshot(
            collection(db, 'projects'), 
            (snapshot) => {
                const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                dispatch({ type: 'SET_PROJECTS', payload: data });
            },
            (error) => setError(error, 'Projects 리스너')
        );
        
        // Seminars 리스너
        const unsubSeminars = onSnapshot(
            collection(db, 'seminars'), 
            (snapshot) => {
                const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                dispatch({ type: 'SET_SEMINARS', payload: data });
            },
            (error) => setError(error, 'Seminars 리스너')
        );
        
        // Attendances 리스너
        const unsubAttendances = onSnapshot(
            collection(db, 'attendances'), 
            (snapshot) => {
                const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                dispatch({ type: 'SET_ATTENDANCES', payload: data });
            },
            (error) => setError(error, 'Attendances 리스너')
        );
        
        dispatch({ type: 'SET_LOADING', payload: false });
        
        // 컴포넌트 언마운트 시 리스너 해제
        return () => {
            console.log('[Firebase] 리스너 해제');
            unsubUsers();
            unsubPosts();
            unsubEquipments();
            unsubProjects();
            unsubSeminars();
            unsubAttendances();
        };
    }, [initialized, setError]);
    
    // 다크모드 클래스 적용
    useEffect(() => {
        if (state.darkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [state.darkMode]);
    
    // Firebase CRUD 함수들
    // 사용자 관련
    const addUser = useCallback(async (user) => {
        try {
            const docRef = await addDoc(collection(db, 'users'), user);
            console.log('[성공] 사용자 추가:', docRef.id);
            return { success: true, id: docRef.id };
        } catch (error) {
            setError(error, '사용자 추가');
            return { success: false, error: error.message };
        }
    }, [setError]);
    
    const updateUser = useCallback(async (userData) => {
        try {
            const userDoc = doc(db, 'users', userData.id);
            await setDoc(userDoc, userData, { merge: true });
            // 현재 로그인한 사용자면 상태도 업데이트
            if (state.user?.id === userData.id) {
                dispatch({ type: 'UPDATE_CURRENT_USER', payload: userData });
            }
            console.log('[성공] 사용자 업데이트:', userData.id);
            return { success: true };
        } catch (error) {
            setError(error, '사용자 업데이트');
            return { success: false, error: error.message };
        }
    }, [state.user?.id, setError]);
    
    const updateUserRole = useCallback(async (id, role) => {
        try {
            const userDoc = doc(db, 'users', id);
            await setDoc(userDoc, { role }, { merge: true });
            console.log('[성공] 역할 변경:', id, role);
            return { success: true };
        } catch (error) {
            setError(error, '역할 변경');
            return { success: false, error: error.message };
        }
    }, [setError]);
    
    // 게시판 관련
    const addPost = useCallback(async (post) => {
        try {
            const postId = post.id || Date.now().toString();
            const postDoc = doc(db, 'posts', postId);
            await setDoc(postDoc, {
                ...post,
                id: postId,
                createdAt: new Date().toISOString()
            });
            console.log('[성공] 게시글 추가:', postId);
            return { success: true, id: postId };
        } catch (error) {
            setError(error, '게시글 추가');
            return { success: false, error: error.message };
        }
    }, [setError]);
    
    const updatePost = useCallback(async (post) => {
        try {
            const postDoc = doc(db, 'posts', post.id);
            await setDoc(postDoc, post, { merge: true });
            console.log('[성공] 게시글 업데이트:', post.id);
            return { success: true };
        } catch (error) {
            setError(error, '게시글 업데이트');
            return { success: false, error: error.message };
        }
    }, [setError]);
    
    const deletePost = useCallback(async (id) => {
        try {
            await deleteDoc(doc(db, 'posts', id));
            console.log('[성공] 게시글 삭제:', id);
            return { success: true };
        } catch (error) {
            setError(error, '게시글 삭제');
            return { success: false, error: error.message };
        }
    }, [setError]);
    
    const incrementViews = useCallback(async (id) => {
        try {
            const post = state.posts.find(p => p.id === id);
            if (post) {
                const postDoc = doc(db, 'posts', id);
                await setDoc(postDoc, { views: (post.views || 0) + 1 }, { merge: true });
            }
            return { success: true };
        } catch (error) {
            setError(error, '조회수 증가');
            return { success: false, error: error.message };
        }
    }, [state.posts, setError]);
    
    const addComment = useCallback(async (postId, comment) => {
        try {
            const post = state.posts.find(p => p.id === postId);
            if (post) {
                const postDoc = doc(db, 'posts', postId);
                await setDoc(postDoc, { 
                    comments: [...(post.comments || []), comment] 
                }, { merge: true });
            }
            console.log('[성공] 댓글 추가:', postId);
            return { success: true };
        } catch (error) {
            setError(error, '댓글 추가');
            return { success: false, error: error.message };
        }
    }, [state.posts, setError]);
    
    // 장비 관련
    const addEquipment = useCallback(async (equipment) => {
        try {
            const equipId = equipment.id || Date.now().toString();
            const equipDoc = doc(db, 'equipments', equipId);
            await setDoc(equipDoc, {
                ...equipment,
                id: equipId
            });
            console.log('[성공] 장비 추가:', equipId);
            return { success: true, id: equipId };
        } catch (error) {
            setError(error, '장비 추가');
            return { success: false, error: error.message };
        }
    }, [setError]);
    
    const updateEquipment = useCallback(async (equipment) => {
        try {
            const equipDoc = doc(db, 'equipments', equipment.id);
            await setDoc(equipDoc, equipment, { merge: true });
            console.log('[성공] 장비 업데이트:', equipment.id);
            return { success: true };
        } catch (error) {
            setError(error, '장비 업데이트');
            return { success: false, error: error.message };
        }
    }, [setError]);
    
    const deleteEquipment = useCallback(async (id) => {
        try {
            await deleteDoc(doc(db, 'equipments', id));
            console.log('[성공] 장비 삭제:', id);
            return { success: true };
        } catch (error) {
            setError(error, '장비 삭제');
            return { success: false, error: error.message };
        }
    }, [setError]);
    
    // 프로젝트 관련
    const addProject = useCallback(async (project) => {
        try {
            const projId = project.id || Date.now().toString();
            const projDoc = doc(db, 'projects', projId);
            await setDoc(projDoc, {
                ...project,
                id: projId
            });
            console.log('[성공] 프로젝트 추가:', projId);
            return { success: true, id: projId };
        } catch (error) {
            setError(error, '프로젝트 추가');
            return { success: false, error: error.message };
        }
    }, [setError]);
    
    const updateProject = useCallback(async (project) => {
        try {
            const projDoc = doc(db, 'projects', project.id);
            await setDoc(projDoc, project, { merge: true });
            console.log('[성공] 프로젝트 업데이트:', project.id);
            return { success: true };
        } catch (error) {
            setError(error, '프로젝트 업데이트');
            return { success: false, error: error.message };
        }
    }, [setError]);
    
    const deleteProject = useCallback(async (id) => {
        try {
            await deleteDoc(doc(db, 'projects', id));
            console.log('[성공] 프로젝트 삭제:', id);
            return { success: true };
        } catch (error) {
            setError(error, '프로젝트 삭제');
            return { success: false, error: error.message };
        }
    }, [setError]);
    
    const archiveProject = useCallback(async (id) => {
        try {
            const projDoc = doc(db, 'projects', id);
            await setDoc(projDoc, { archived: true }, { merge: true });
            console.log('[성공] 프로젝트 아카이브:', id);
            return { success: true };
        } catch (error) {
            setError(error, '프로젝트 아카이브');
            return { success: false, error: error.message };
        }
    }, [setError]);
    
    const restoreProject = useCallback(async (id) => {
        try {
            const projDoc = doc(db, 'projects', id);
            await setDoc(projDoc, { archived: false, status: 'in-progress' }, { merge: true });
            console.log('[성공] 프로젝트 복원:', id);
            return { success: true };
        } catch (error) {
            setError(error, '프로젝트 복원');
            return { success: false, error: error.message };
        }
    }, [setError]);
    
    // 세미나 관련
    const addSeminar = useCallback(async (seminar) => {
        try {
            const semId = seminar.id || Date.now().toString();
            const semDoc = doc(db, 'seminars', semId);
            await setDoc(semDoc, {
                ...seminar,
                id: semId
            });
            console.log('[성공] 세미나 추가:', semId);
            return { success: true, id: semId };
        } catch (error) {
            setError(error, '세미나 추가');
            return { success: false, error: error.message };
        }
    }, [setError]);
    
    const updateSeminar = useCallback(async (seminar) => {
        try {
            const semDoc = doc(db, 'seminars', seminar.id);
            await setDoc(semDoc, seminar, { merge: true });
            console.log('[성공] 세미나 업데이트:', seminar.id);
            return { success: true };
        } catch (error) {
            setError(error, '세미나 업데이트');
            return { success: false, error: error.message };
        }
    }, [setError]);
    
    const deleteSeminar = useCallback(async (id) => {
        try {
            await deleteDoc(doc(db, 'seminars', id));
            console.log('[성공] 세미나 삭제:', id);
            return { success: true };
        } catch (error) {
            setError(error, '세미나 삭제');
            return { success: false, error: error.message };
        }
    }, [setError]);
    
    // 출석 관련
    const addAttendance = useCallback(async (attendance) => {
        try {
            // setDoc을 사용하여 지정한 ID로 문서 생성
            const attDoc = doc(db, 'attendances', attendance.id);
            await setDoc(attDoc, attendance);
            console.log('[성공] 출석 추가:', attendance.id);
            return { success: true };
        } catch (error) {
            setError(error, '출석 추가');
            return { success: false, error: error.message };
        }
    }, [setError]);
    
    const updateAttendance = useCallback(async (attendance) => {
        try {
            const { id, ...updateData } = attendance;
            const attDoc = doc(db, 'attendances', id);
            await setDoc(attDoc, updateData, { merge: true });
            console.log('[성공] 출석 업데이트:', id, updateData);
            return { success: true };
        } catch (error) {
            setError(error, '출석 업데이트');
            return { success: false, error: error.message };
        }
    }, [setError]);
    
    const deleteAttendance = useCallback(async (id) => {
        try {
            await deleteDoc(doc(db, 'attendances', id));
            console.log('[성공] 출석 삭제:', id);
            return { success: true };
        } catch (error) {
            setError(error, '출석 삭제');
            return { success: false, error: error.message };
        }
    }, [setError]);
    
    // 인증 함수들
    const login = useCallback((user) => {
        sessionStorage.setItem('pllab-session-id', user.id);
        dispatch({ type: 'LOGIN', payload: user });
    }, []);
    
    const logout = useCallback(() => {
        sessionStorage.removeItem('pllab-session-id');
        dispatch({ type: 'LOGOUT' });
    }, []);
    
    const toggleDarkMode = useCallback(() => {
        dispatch({ type: 'TOGGLE_DARK_MODE' });
    }, []);
    
    // Context value
    // 로딩 = Firebase 초기화 완료 + 로그인 복원 완료
    const isLoading = !initialized || !loginRestored;
    
    const value = useMemo(() => ({
        // 상태
        ...state,
        isLoading,
        
        // 인증
        login,
        logout,
        
        // 테마
        toggleDarkMode,
        
        // 에러 처리
        clearError,
        
        // Firebase CRUD 함수들
        addUser,
        updateUser,
        updateUserRole,
        
        addPost,
        updatePost,
        deletePost,
        incrementViews,
        addComment,
        
        addEquipment,
        updateEquipment,
        deleteEquipment,
        
        addProject,
        updateProject,
        deleteProject,
        archiveProject,
        restoreProject,
        
        addSeminar,
        updateSeminar,
        deleteSeminar,
        
        addAttendance,
        updateAttendance,
        deleteAttendance,
    }), [
        state,
        isLoading,
        login,
        logout,
        toggleDarkMode,
        clearError,
        addUser,
        updateUser,
        updateUserRole,
        addPost,
        updatePost,
        deletePost,
        incrementViews,
        addComment,
        addEquipment,
        updateEquipment,
        deleteEquipment,
        addProject,
        updateProject,
        deleteProject,
        archiveProject,
        restoreProject,
        addSeminar,
        updateSeminar,
        deleteSeminar,
        addAttendance,
        updateAttendance,
        deleteAttendance,
    ]);
    
    // 로딩 중 표시
    if (state.loading && initialized) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                    <p className="text-gray-500 dark:text-gray-400">데이터 로딩 중...</p>
                </div>
            </div>
        );
    }
    
    return (
        <PLLabContext.Provider value={value}>
            {children}
        </PLLabContext.Provider>
    );
}

// 커스텀 훅
export function usePLLab() {
    const context = useContext(PLLabContext);
    if (!context) {
        throw new Error('usePLLab must be used within PLLabProvider');
    }
    return context;
}