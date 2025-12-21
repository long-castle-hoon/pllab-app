// Equipment.jsx - 장비 관리 페이지
import { useState, useMemo, useCallback, memo, useEffect } from 'react';
import { usePLLab } from './PLLabContext';
import { getEquipmentStatusLabel, getEquipmentCategoryLabel, 
        canBorrowEquipment, canReturnEquipment, canManageEquipment, needsReturnConfirmation,
        EquipmentStatus, EquipmentCategory, formatDate } from './utils.jsx';
import { Monitor, Plus, Edit, Trash2, X, Search, Filter, MonitorSmartphone, Keyboard, 
            Server, BookOpen, Laptop, Mouse } from 'lucide-react';

// 장비 카드 컴포넌트
const EquipmentCard = memo(({ equipment, user, users, canBorrow, canReturn, canManage, onBorrow, 
                                                        onReturn, onEdit, onDelete }) => {
    const borrower = users.find(u => u.id === equipment.borrowerId);
    const statusColors = {
        available: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
        borrowed: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
        maintenance: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
        broken: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
    };
    
    const categoryIcons = {
        desktop: <Monitor size={28} className="text-blue-500" />,
        monitor: <MonitorSmartphone size={28} className="text-purple-500" />,
        laptop: <Laptop size={28} className="text-indigo-500" />,
        keyboard: <Keyboard size={28} className="text-green-500" />,
        mouse: <Mouse size={28} className="text-pink-500" />,
        server: <Server size={28} className="text-orange-500" />,
        book: <BookOpen size={28} className="text-amber-500" />
    };
    
    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-slate-700 flex items-center justify-center">
                    {categoryIcons[equipment.category]}
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[equipment.status]}`}>
                    {getEquipmentStatusLabel(equipment.status)}
                </span>
            </div>
            
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                {equipment.name}
            </h3>
            
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                {getEquipmentCategoryLabel(equipment.category)}
            </p>
            
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                {equipment.description}
            </p>
            
            {equipment.status === 'borrowed' && borrower && (
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-4 p-3 bg-gray-50 dark:bg-slate-700/50 rounded-xl">
                    <p>대여자: {borrower.name}</p>
                    <p>대여일: {formatDate(equipment.borrowDate)}</p>
                </div>
            )}
            
            <div className="flex gap-2 flex-wrap">
                {equipment.status === 'available' && canBorrow && (
                    <button onClick={() => onBorrow(equipment)}
                        className="flex-1 py-2 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 
                                    text-white font-medium text-sm hover:shadow-lg transition-all duration-300">
                        대여하기
                    </button>
                )}
                
                {equipment.status === 'borrowed' && canReturn(equipment.borrowerId) && (
                    <button
                        onClick={() => onReturn(equipment)}
                        className="flex-1 py-2 px-4 rounded-xl bg-gradient-to-r from-green-600 to-green-500 
                                    text-white font-medium text-sm hover:shadow-lg transition-all duration-300">
                        반납하기
                    </button>
                )}
                
                {canManage && (
                    <>
                        <button onClick={() => onEdit(equipment)}
                            className="p-2 text-gray-500 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors">
                            <Edit size={18}/>
                        </button>
                        <button onClick={() => onDelete(equipment.id)}
                            className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors">
                            <Trash2 size={18}/>
                        </button>
                    </>
                )}
            </div>
        </div>
    );
});

// 장비 모달 컴포넌트
const EquipmentModal = memo(({ isOpen, onClose, equipment, onSave }) => {
    const [formData, setFormData] = useState({
        name: '',
        category: 'desktop',
        status: 'available',
        description: ''
    });
    
    // equipment prop이 변경될 때 formData 업데이트
    useEffect(() => {
        if (equipment) {
            setFormData({
                name: equipment.name || '',
                category: equipment.category || 'desktop',
                status: equipment.status || 'available',
                description: equipment.description || ''
            });
        } else {
            setFormData({
                name: '',
                category: 'desktop',
                status: 'available',
                description: ''
            });
        }
    }, [equipment]);
    
    const handleChange = useCallback((e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    }, []);
    
    const handleSubmit = useCallback((e) => {
        e.preventDefault();
        const equipmentData = {
            id: equipment?.id || Date.now().toString(),
            name: formData.name,
            category: formData.category,
            status: formData.status,
            description: formData.description,
            ...(equipment?.borrowerId && { borrowerId: equipment.borrowerId }),
            ...(equipment?.borrowDate && { borrowDate: equipment.borrowDate })
        };
        console.log('[장비 저장 데이터]', equipmentData);
        onSave(equipmentData);
        onClose();
    }, [formData, equipment, onSave, onClose]);
    
    if (!isOpen) return null;
    
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl"
                onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                        {equipment ? '장비 수정' : '새 장비'}
                    </h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg">
                        <X size={20} className="text-gray-500" />
                    </button>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            장비명
                        </label>
                        <input type="text" name="name" value={formData.name} onChange={handleChange} required
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 
                                        bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"/>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            분류
                        </label>
                        <select name="category" value={formData.category} onChange={handleChange}
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 
                                        bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500">
                            {Object.entries(EquipmentCategory).map(([key, value]) => (
                                <option key={value} value={value}>
                                    {getEquipmentCategoryLabel(value)}
                                </option>
                            ))}
                        </select>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            상태
                        </label>
                        <select name="status" value={formData.status} onChange={handleChange}
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 
                                        bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500">
                            {Object.entries(EquipmentStatus).map(([key, value]) => (
                                <option key={value} value={value}>
                                    {getEquipmentStatusLabel(value)}
                                </option>
                            ))}
                        </select>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            설명
                        </label>
                        <textarea name="description" value={formData.description} onChange={handleChange} rows={3}
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 
                                        text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 resize-none"/>
                    </div>
                    
                    <div className="flex gap-3 pt-4">
                        <button type="button" onClick={onClose}
                            className="flex-1 py-3 px-4 rounded-xl border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 
                                        font-medium hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
                            취소
                        </button>
                        <button type="submit"
                            className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 text-white font-medium 
                                            shadow-lg hover:shadow-xl transition-all duration-300">
                            {equipment ? '수정' : '등록'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
});

// 메인 장비 페이지
export default function Equipment() {
    const { user, users, equipments, addEquipment, updateEquipment, deleteEquipment } = usePLLab();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingEquipment, setEditingEquipment] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    
    // 권한 체크
    const canBorrow = useMemo(() => canBorrowEquipment(user?.role), [user]);
    const canManage = useMemo(() => canManageEquipment(user?.role), [user]);
    
    const checkCanReturn = useCallback((borrowerId) => {
        return canReturnEquipment(user?.role, borrowerId, user?.id);
    }, [user]);
    
    // 필터링된 장비
    const filteredEquipments = useMemo(() => {
        return equipments.filter(e => {
            const matchesSearch = (e.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                                 (e.description || '').toLowerCase().includes(searchTerm.toLowerCase());
            const matchesCategory = categoryFilter === 'all' || e.category === categoryFilter;
            const matchesStatus = statusFilter === 'all' || e.status === statusFilter;
            return matchesSearch && matchesCategory && matchesStatus;
        });
    }, [equipments, searchTerm, categoryFilter, statusFilter]);
    
    const handleBorrow = useCallback(async (equipment) => {
        await updateEquipment({
            id: equipment.id,
            status: 'borrowed',
            borrowerId: user.id,
            borrowDate: new Date().toISOString().split('T')[0]
        });
    }, [user, updateEquipment]);
    
    const handleReturn = useCallback(async (equipment) => {
        // 본인이 아닌 관리자급이 반납할 때 확인 창 표시
        if (needsReturnConfirmation(user?.role, equipment.borrowerId, user?.id)) {
            const borrower = users.find(u => u.id === equipment.borrowerId);
            const borrowerName = borrower?.name || '알 수 없는 사용자';
            if (!window.confirm(`정말 ${borrowerName}님이 반납 하셨습니까?`)) {
                return; // 취소
            }
        }
        
        await updateEquipment({
            id: equipment.id,
            status: 'available',
            borrowerId: null,
            borrowDate: null,
            returnDate: new Date().toISOString().split('T')[0]
        });
    }, [user, users, updateEquipment]);
    
    const handleEdit = useCallback((equipment) => {
        setEditingEquipment(equipment);
        setIsModalOpen(true);
    }, []);
    
    const handleDelete = useCallback(async (id) => {
        if (confirm('정말 삭제하시겠습니까?')) {
            await deleteEquipment(id);
        }
    }, [deleteEquipment]);
    
    const handleSave = useCallback(async (equipmentData) => {
        if (editingEquipment) {
            await updateEquipment(equipmentData);
        } else {
            await addEquipment(equipmentData);
        }
        setEditingEquipment(null);
    }, [editingEquipment, addEquipment, updateEquipment]);
    
    return (
        <div className="min-h-screen py-8 px-4 bg-gray-50 dark:bg-slate-900">
            <div className="max-w-6xl mx-auto">
                {/* 헤더 */}
                <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                            <Monitor className="text-blue-500" />
                            장비 관리
                        </h1>
                        <p className="mt-2 text-gray-600 dark:text-gray-400">
                            연구실 장비 현황 및 대여를 관리하세요
                        </p>
                    </div>
                    
                    {canManage && (
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 text-white font-medium 
                                        shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5">
                            <Plus size={20}/>
                            새 장비
                        </button>
                    )}
                </div>
                
                {/* 필터 */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-lg mb-6">
                    <div className="flex flex-wrap gap-4">
                        {/* 검색 */}
                        <div className="flex-1 min-w-[200px] relative">
                            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input type="text" placeholder="장비 검색..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 
                                            bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"/>
                        </div>
                        
                        {/* 분류 필터 */}
                        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
                            className="px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 
                                        text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500">
                            <option value="all">전체 분류</option>
                            {Object.entries(EquipmentCategory).map(([key, value]) => (
                                <option key={value} value={value}>
                                    {getEquipmentCategoryLabel(value)}
                                </option>
                            ))}
                        </select>
                        
                        {/* 상태 필터 */}
                        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
                            className="px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 
                                        dark:text-white focus:ring-2 focus:ring-blue-500">
                            <option value="all">전체 상태</option>
                            {Object.entries(EquipmentStatus).map(([key, value]) => (
                                <option key={value} value={value}>
                                    {getEquipmentStatusLabel(value)}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
                
                {/* 장비 목록 */}
                {filteredEquipments.length > 0 ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredEquipments.map(equipment => (
                            <EquipmentCard key={equipment.id} equipment={equipment} user={user} users={users} canBorrow={canBorrow}
                                canReturn={checkCanReturn} canManage={canManage} onBorrow={handleBorrow} onReturn={handleReturn}
                                onEdit={handleEdit} onDelete={handleDelete}/>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-2xl">
                        <Monitor size={48} className="mx-auto mb-4 text-gray-400"/>
                        <p className="text-gray-500 dark:text-gray-400">장비가 없습니다.</p>
                    </div>
                )}
                
                {/* 모달 */}
                <EquipmentModal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setEditingEquipment(null); }}
                    equipment={editingEquipment} onSave={handleSave}/>
            </div>
        </div>
    );
}