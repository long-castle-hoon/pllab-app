// Seminar.jsx - 세미나 관리 페이지
import { useState, useMemo, useCallback, memo, useEffect } from 'react';
import { usePLLab } from './PLLabContext';
import { formatDate, Roles } from './utils.jsx';
import { GuestRestricted } from './components';
import { Calendar, Plus, Edit, Trash2, MapPin, User, X } from 'lucide-react';

// 세미나 카드 컴포넌트
const SeminarCard = memo(({ seminar, canEdit, onEdit, onDelete }) => {
    const isPast = new Date(seminar.date) < new Date();
    
    return (
        <div className={`bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 
        ${ isPast ? 'opacity-60' : ''}`}>
            <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400">
                    <Calendar size={16} />
                    <span>{formatDate(seminar.date)}</span>
                    {isPast && <span className="px-2 py-0.5 bg-gray-200 dark:bg-gray-700 rounded text-gray-600 dark:text-gray-400 text-xs">종료</span>}
                </div>
                {canEdit && (
                    <div className="flex gap-2">
                        <button onClick={() => onEdit(seminar)}
                            className="p-2 text-gray-500 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors">
                            <Edit size={16}/>
                        </button>
                        <button onClick={() => onDelete(seminar.id)}
                            className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors">
                            <Trash2 size={16}/>
                        </button>
                    </div>
                )}
            </div>
            
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                {seminar.title}
            </h3>
            
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                {seminar.description}
            </p>
            
            <div className="flex flex-wrap gap-4 text-sm text-gray-500 dark:text-gray-400">
                <div className="flex items-center gap-1">
                    <User size={14} />
                    <span>{seminar.presenter}</span>
                </div>
                <div className="flex items-center gap-1">
                    <MapPin size={14} />
                    <span>{seminar.location}</span>
                </div>
            </div>
        </div>
    );
});

// 세미나 모달 컴포넌트
const SeminarModal = memo(({ isOpen, onClose, seminar, onSave }) => {
    const [formData, setFormData] = useState({
        title: '',
        presenter: '',
        date: new Date().toISOString().split('T')[0],
        description: ''
    });
    
    // seminar prop이 변경될 때 formData 업데이트
    useEffect(() => {
        if (seminar) {
            setFormData({
                title: seminar.title || '',
                presenter: seminar.presenter || '',
                date: seminar.date || new Date().toISOString().split('T')[0],
                description: seminar.description || ''
            });
        } else {
            setFormData({
                title: '',
                presenter: '',
                date: new Date().toISOString().split('T')[0],
                description: ''
            });
        }
    }, [seminar]);
    
    const handleChange = useCallback((e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    }, []);
    
    const handleSubmit = useCallback((e) => {
        e.preventDefault();
        onSave({
            ...formData,
            id: seminar?.id || Date.now().toString(),
            location: '공다B 409-PL랩'  // 세미나는 랩실로 고정
        });
        onClose();
    }, [formData, seminar, onSave, onClose]);
    
    if (!isOpen) return null;
    
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl"
                onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                        {seminar ? '세미나 수정' : '새 세미나'}
                    </h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg">
                        <X size={20} className="text-gray-500" />
                    </button>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            제목
                        </label>
                        <input type="text" name="title" value={formData.title} onChange={handleChange} required
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 
                                        dark:text-white focus:ring-2 focus:ring-blue-500"
                            placeholder="세미나 제목"/>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            발표자
                        </label>
                        <input type="text" name="presenter" value={formData.presenter} onChange={handleChange} required
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 
                                        text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                            placeholder="발표자 이름"/>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            날짜
                        </label>
                        <input type="date" name="date" value={formData.date} onChange={handleChange} required
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 
                                        text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"/>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            장소
                        </label>
                        <input type="text" value="공다B 409-PL랩" disabled
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-gray-100 
                                        dark:bg-slate-600 text-gray-500 dark:text-gray-400"/>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">장소는 변경할 수 없습니다</p>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            설명
                        </label>
                        <textarea name="description" value={formData.description} onChange={handleChange} rows={3}
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 
                                        dark:text-white focus:ring-2 focus:ring-blue-500 resize-none"
                            placeholder="세미나 설명"/>
                    </div>
                    
                    <div className="flex gap-3 pt-4">
                        <button type="button" onClick={onClose}
                            className="flex-1 py-3 px-4 rounded-xl border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 font-medium 
                                        hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
                            취소
                        </button>
                        <button type="submit" className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 text-white font-medium shadow-lg 
                                                            hover:shadow-xl transition-all duration-300">
                            {seminar ? '수정' : '등록'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
});

// 메인 세미나 페이지
export default function Seminar() {
    const { user, seminars, addSeminar, updateSeminar, deleteSeminar } = usePLLab();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSeminar, setEditingSeminar] = useState(null);
    const [filter, setFilter] = useState('all');
    
    // 편집 권한 체크
    const canEdit = useMemo(() => {
        return [Roles.ADMIN, Roles.PROFESSOR, Roles.LEADER, Roles.MEMBER].includes(user?.role);
    }, [user?.role]);
    
    // 필터링된 세미나
    const filteredSeminars = useMemo(() => {
        if (!seminars) return [];
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        let filtered = [...seminars];
        
        if (filter === 'upcoming') {
            filtered = filtered.filter(s => new Date(s.date) >= today);
        } else if (filter === 'past') {
            filtered = filtered.filter(s => new Date(s.date) < today);
        }
        
        // 가까운 날짜순 정렬
        return filtered.sort((a, b) => new Date(a.date) - new Date(b.date));
    }, [seminars, filter]);
    
    const handleEdit = useCallback((seminar) => {
        setEditingSeminar(seminar);
        setIsModalOpen(true);
    }, []);
    
    const handleDelete = useCallback(async (id) => {
        if (confirm('정말 삭제하시겠습니까?')) {
            await deleteSeminar(id);
        }
    }, [deleteSeminar]);
    
    const handleSave = useCallback(async (seminarData) => {
        if (editingSeminar) {
            await updateSeminar(seminarData);
        } else {
            await addSeminar(seminarData);
        }
        setEditingSeminar(null);
    }, [editingSeminar, addSeminar, updateSeminar]);
    
    const handleCloseModal = useCallback(() => {
        setIsModalOpen(false);
        setEditingSeminar(null);
    }, []);
    
    // 게스트는 접근 제한
    if (!user || user.role === 'guest') {
        return <GuestRestricted />;
    }
    
    return (
        <div className="min-h-screen py-8 px-4 bg-gray-50 dark:bg-slate-900">
            <div className="max-w-6xl mx-auto">
                {/* 헤더 */}
                <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                            <Calendar className="text-blue-500" />
                            세미나
                        </h1>
                        <p className="mt-2 text-gray-600 dark:text-gray-400">
                            세미나 일정을 확인하고 관리하세요!
                        </p>
                    </div>
                    
                    {canEdit && (
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 text-white 
                                            font-medium shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5">
                            <Plus size={20}/>
                            새 세미나
                        </button>
                    )}
                </div>
                
                {/* 필터 */}
                <div className="flex gap-2 mb-6">
                    {[  { value: 'all', label: '전체' },
                        { value: 'upcoming', label: '예정' },
                        { value: 'past', label: '종료' }
                    ].map(({ value, label }) => (
                        <button key={value} onClick={() => setFilter(value)}
                            className={`px-4 py-2 rounded-xl font-medium transition-all duration-300 
                                ${ filter === value
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700'
                                }`}>
                            {label}
                        </button>
                    ))}
                </div>
                
                {/* 세미나 목록 */}
                {filteredSeminars.length > 0 ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredSeminars.map(seminar => (
                            <SeminarCard key={seminar.id} seminar={seminar} canEdit={canEdit}
                                onEdit={handleEdit} onDelete={handleDelete}/>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-2xl">
                        <Calendar size={48} className="mx-auto mb-4 text-gray-400" />
                        <p className="text-gray-500 dark:text-gray-400">등록된 세미나가 없습니다.</p>
                    </div>
                )}
                
                {/* 모달 */}
                <SeminarModal isOpen={isModalOpen} onClose={handleCloseModal}
                    seminar={editingSeminar} onSave={handleSave}/>
            </div>
        </div>
    );
}