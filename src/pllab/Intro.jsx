// Intro.jsx - 소개 페이지 (교수님 소개 + 연구실 소개, 탭 전환)
import { memo, useState } from 'react';
import { Mail, Phone, BookOpen, Award, GraduationCap, Briefcase, FileText, Lightbulb,
        Building2, Monitor, Trophy, ChevronLeft, ChevronRight, X, User } from 'lucide-react';
import ProfImg from './images/prof.png';

// 이미지 imports
import facilities1 from './images/facilities1.jpg';
import facilities2 from './images/facilities2.jpg';
import facilities3 from './images/facilities3.jpg';
import facilities4 from './images/facilities4.jpg';
import facilities5 from './images/facilities5.jpg';
import facilities6 from './images/facilities6.jpg';
import facilities7 from './images/facilities7.jpg';
import facilities8 from './images/facilities8.jpg';
import facilities9 from './images/facilities9.jpg';
import inside1 from './images/inside1.jpg';
import inside2 from './images/inside2.jpg';
import inside3 from './images/inside3.jpg';
import inside4 from './images/inside4.jpg';
import outcome1 from './images/outcome1.jpg';
import outcome2 from './images/outcome2.jpg';

// 섹션 카드 컴포넌트
const SectionCard = memo(({ icon: Icon, title, children }) => {
    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-3">
                <Icon className="text-blue-500" size={24} />
                {title}
            </h3>
            {children}
        </div>
    );
});

// 이미지 갤러리 컴포넌트
const ImageGallery = memo(({ images, title }) => {
    const [selectedIndex, setSelectedIndex] = useState(null);
    const openModal = (index) => setSelectedIndex(index);
    const closeModal = () => setSelectedIndex(null);
    const nextImage = () => setSelectedIndex((prev) => (prev + 1) % images.length);
    const prevImage = () => setSelectedIndex((prev) => (prev - 1 + images.length) % images.length);

    return (
        <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {images.map((img, index) => (
                    <div key={index} onClick={() => openModal(index)}
                        className="aspect-video rounded-xl overflow-hidden cursor-pointer hover:scale-105 transition-transform duration-300 shadow-md">
                        <img src={img} alt={`${title} ${index + 1}`} className="w-full h-full object-cover"/>
                    </div>
                ))}
            </div>

            {/* 이미지 모달 */}
            {selectedIndex !== null && (
                <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center" onClick={closeModal}>
                    <button onClick={closeModal} className="absolute top-4 right-4 text-white hover:text-gray-300 z-10">
                        <X size={32}/>
                    </button>
                    
                    <button onClick={(e) => { e.stopPropagation(); prevImage(); }} className="absolute left-4 text-white hover:text-gray-300 p-2">
                        <ChevronLeft size={48}/>
                    </button>
                    
                    <img src={images[selectedIndex]} alt={`${title} ${selectedIndex + 1}`}
                        className="max-w-[90vw] max-h-[90vh] object-contain" onClick={(e) => e.stopPropagation()}/>
                    
                    <button onClick={(e) => { e.stopPropagation(); nextImage(); }}
                        className="absolute right-4 text-white hover:text-gray-300 p-2">
                        <ChevronRight size={48}/>
                    </button>
                    
                    <div className="absolute bottom-4 text-white text-sm">
                        {selectedIndex + 1} / {images.length}
                    </div>
                </div>
            )}
        </>
    );
});

// 연구실 소개 탭 컴포넌트
const LabIntro = memo(({ facilitiesImages, insideImages, outcomeImages }) => {
    return (
        <div className="space-y-8">
            {/* 연구실 소개 헤더 */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl p-8 text-white relative overflow-hidden">
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-10 right-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
                    <div className="absolute bottom-10 left-10 w-56 h-56 bg-white rounded-full blur-3xl"></div>
                </div>
                
                <div className="relative">
                    <p className="text-indigo-200 text-sm uppercase tracking-wider mb-2">Daejin University</p>
                    <h1 className="text-3xl md:text-4xl font-bold mb-4">웹/앱 프로그래밍 실습실</h1>
                    <p className="text-lg text-indigo-100 leading-relaxed mb-4">
                        대진대학교 컴퓨터공학과 PL 랩에서는 소프트웨어 개발과 관련하여 SW엔지니어링, 프로그래밍언어, 자료구조/알고리즘 등 다양한 분야에 대해 연구하고 프로그램을 개발하고 있습니다.
                    </p>
                    <p className="text-indigo-100 leading-relaxed">
                        개발에서는 C/C++, 자바, 자바스크립트, 파이썬, C#, 코틀린, Swift 등 다양한 언어를 사용하며 어떤 한 분야에 특정되지 않습니다. 즉, 프론트엔드, 백엔드, 안드로이드 앱, 애플 앱, 유니티 모바일 게임 개발 등 다양한 분야를 주제로 학습하며 세미나를 진행하고 있습니다.
                    </p>
                </div>
            </div>

            {/* 보유 시설 및 장비 */}
            <SectionCard icon={Monitor} title="보유 시설 및 장비">
                <ImageGallery images={facilitiesImages} title="보유 시설 및 장비" />
            </SectionCard>

            {/* 연구실 모습 */}
            <SectionCard icon={Building2} title="연구실 모습">
                <ImageGallery images={insideImages} title="연구실 모습" />
            </SectionCard>

            {/* 성과 및 결과물 */}
            <SectionCard icon={Trophy} title="성과 및 결과물">
                <ImageGallery images={outcomeImages} title="성과 및 결과물" />
            </SectionCard>
        </div>
    );
});

// 교수님 소개 탭 컴포넌트
const ProfessorIntro = memo(() => {
    // 연구 분야
    const researchFields = ['시맨틱웹', '온톨로지', '정보검색', '지식공학'];
    
    // 소속 학회
    const societies = ['한국인터넷정보학회', '한국정보기술학회'];
    
    // 학력
    const education = [
        { degree: '박사', school: '서울대학교', major: '컴퓨터시스템 전공', year: '2007' },
        { degree: '석사', school: '홍익대학교', major: '프로그래밍언어 전공', year: '1994' },
        { degree: '학사', school: '홍익대학교', major: '통계계산/그래픽스 전공', year: '1992' },
    ];
    
    // 경력
    const careers = [
        { position: '연구원', organization: '서울대언론정보연구소', period: '2007.04~2008.02' },
        { position: '시간강사', organization: '연세대학교', period: '2007.03~2008.02' },
        { position: '시간강사', organization: '서울대학교', period: '2006.03~2008.02' },
        { position: '초빙교수', organization: '서울디지털대학교', period: '2006.03~2007.02' },
        { position: '겸임교수', organization: '한국산업기술대학교', period: '2005.03~2007.02' },
        { position: '겸임전임강사', organization: '동서울대학', period: '2001.03~2005.02' },
        { position: '책임컨설턴트', organization: '(주)한국시스템경영그룹', period: '1999.08~2007.02' },
        { position: '선임연구원', organization: '(주)한국정보시스템', period: '1994.02~1999.07' },
    ];
    
    // 주요 논문 (최근 5개)
    const papers = [
        { title: '교과기반 학습성취 평가 및 적응형 피드백 시스템 설계', journal: '문화기술의 융합', year: '2022.11' },
        { title: '역량기반 학습성과 평가 시스템 구현을 위한 데이터 모델링 및 알고리즘 설계', journal: '융합정보논문지', year: '2021.11' },
        { title: '저작물 이용권한 명세를 위한 ODRL 확장 모델 및 프로토타입 설계', journal: '융합정보논문지', year: '2020.01' },
        { title: '성취기준 통합 데이터 모델을 통한 성취평가 지원 시스템 모델링', journal: '한국정보기술학회논문지', year: '2018.12' },
        { title: 'Design of Learning Ontology and Service Model Through Achievement Standards Profile Modeling', journal: 'Transactions on Engineering Technologies', year: '2017.03' },
    ];
    
    // 저서
    const books = [
        { title: '코틀린 기반의 안드로이드 앱 프로그래밍 실전 예제 워크북(기본편)', year: '2024.08' },
        { title: '컴퓨터 문서작성 완벽가이드', year: '2012.03' },
        { title: '엑셀 & 파워포인트 기초 및 활용', year: '2012.03' },
        { title: '(쉽게 배우는) 디지털 콘텐츠 제작 입문', year: '2012.03' },
        { title: '(스스로 타입을 일깨우는) ASP 프로그래밍', year: '2009.05' },
    ];

    return (
        <div className="space-y-6">
            {/* 프로필 헤더 */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-8 text-white relative overflow-hidden">
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-10 left-10 w-32 h-32 bg-white rounded-full blur-3xl"></div>
                    <div className="absolute bottom-10 right-10 w-48 h-48 bg-white rounded-full blur-3xl"></div>
                </div>
                
                <div className="relative flex flex-col md:flex-row items-center gap-8">
                    {/* 프로필 사진 */}
                    <div className="flex-shrink-0">
                        <div className="w-40 h-40 md:w-48 md:h-48 rounded-full overflow-hidden border-4 border-white/30 shadow-2xl">
                            <img src={ProfImg} alt="김정민 교수님" className="w-full h-full object-cover"/>
                        </div>
                    </div>
                    
                    {/* 기본 정보 */}
                    <div className="text-center md:text-left flex-1">
                        <p className="text-blue-200 text-sm uppercase tracking-wider mb-1">Professor</p>
                        <h1 className="text-4xl md:text-5xl font-bold mb-2">김정민</h1>
                        <p className="text-xl text-blue-100 mb-4">대진대학교 컴퓨터공학과</p>
                        
                        {/* 연락처 */}
                        <div className="flex flex-wrap justify-center md:justify-start gap-4">
                            <a href="tel:031-539-1967" className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors">
                                <Phone size={18}/>
                                031-539-1967
                            </a>
                            <a href="mailto:jmkim@daejin.ac.kr" className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors">
                                <Mail size={18}/>
                                jmkim@daejin.ac.kr
                            </a>
                        </div>
                    </div>
                </div>
            </div>
            
            {/* 연구 분야 & 소속 학회 */}
            <div className="grid md:grid-cols-2 gap-6">
                <SectionCard icon={Lightbulb} title="연구 분야">
                    <div className="flex flex-wrap gap-2">
                        {researchFields.map((field) => (
                            <span key={field} className="px-4 py-2 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-full font-medium">
                                {field}
                            </span>
                        ))}
                    </div>
                </SectionCard>
                
                <SectionCard icon={Award} title="소속 학회">
                    <div className="flex flex-wrap gap-2">
                        {societies.map((society) => (
                            <span key={society} className="px-4 py-2 bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 rounded-full font-medium">
                                {society}
                            </span>
                        ))}
                    </div>
                </SectionCard>
            </div>
            
            {/* 학력 */}
            <SectionCard icon={GraduationCap} title="학력">
                <div className="space-y-4">
                    {education.map((edu, index) => (
                        <div key={index} className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-slate-700/50 rounded-xl">
                            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/40 rounded-full flex items-center justify-center flex-shrink-0">
                                <span className="text-blue-600 dark:text-blue-400 font-bold">{edu.degree}</span>
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-900 dark:text-white">{edu.school}</h4>
                                <p className="text-gray-600 dark:text-gray-400">{edu.major}</p>
                                <p className="text-sm text-gray-500 dark:text-gray-500">{edu.year}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </SectionCard>
            
            {/* 경력 */}
            <SectionCard icon={Briefcase} title="경력">
                <div className="grid sm:grid-cols-2 gap-3">
                    {careers.map((career, index) => (
                        <div key={index} className="p-4 bg-gray-50 dark:bg-slate-700/50 rounded-xl">
                            <h4 className="font-bold text-gray-900 dark:text-white">{career.position}</h4>
                            <p className="text-gray-600 dark:text-gray-400">{career.organization}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-500">{career.period}</p>
                        </div>
                    ))}
                </div>
            </SectionCard>
            
            {/* 주요 논문 */}
            <SectionCard icon={FileText} title="주요 논문">
                <div className="space-y-3">
                    {papers.map((paper, index) => (
                        <div key={index} className="p-4 bg-gray-50 dark:bg-slate-700/50 rounded-xl border-l-4 border-blue-500">
                            <h4 className="font-medium text-gray-900 dark:text-white mb-1">
                                「{paper.title}」
                            </h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                {paper.journal} ({paper.year})
                            </p>
                        </div>
                    ))}
                </div>
                <p className="mt-4 text-sm text-gray-500 dark:text-gray-400 text-center">
                    외 다수의 SCI/SCOPUS 논문 게재
                </p>
            </SectionCard>
            
            {/* 저서 */}
            <SectionCard icon={BookOpen} title="저서">
                <div className="grid sm:grid-cols-2 gap-3">
                    {books.map((book, index) => (
                        <div key={index} className="p-4 bg-gray-50 dark:bg-slate-700/50 rounded-xl">
                            <h4 className="font-medium text-gray-900 dark:text-white mb-1">
                                {book.title}
                            </h4>
                            <p className="text-sm text-gray-500 dark:text-gray-500">{book.year}</p>
                        </div>
                    ))}
                </div>
            </SectionCard>
        </div>
    );
});

// 메인 소개 페이지
export default function Introduction() {
    const [activeTab, setActiveTab] = useState('lab'); // 'lab' | 'professor'
    
    // 이미지 배열
    const facilitiesImages = [facilities1, facilities2, facilities3, facilities4, facilities5, facilities6, facilities7, facilities8, facilities9];
    const insideImages = [inside1, inside2, inside3, inside4];
    const outcomeImages = [outcome1, outcome2];

    return (
        <div className="min-h-screen py-8 px-4 bg-gray-50 dark:bg-slate-900">
            <div className="max-w-6xl mx-auto">
                {/* 탭 네비게이션 */}
                <div className="flex justify-center mb-8">
                    <div className="inline-flex gap-8 border-b border-gray-200 dark:border-slate-700">
                        <button onClick={() => setActiveTab('lab')}
                            className={`flex items-center gap-2 px-4 py-3 font-medium transition-all border-b-2 -mb-px 
                                ${ activeTab === 'lab'
                                    ? 'border-gray-900 dark:border-white text-gray-900 dark:text-white'
                                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                                }`}>
                            <Building2 size={20}/>
                            연구실 소개
                        </button>
                        <button
                            onClick={() => setActiveTab('professor')}
                            className={`flex items-center gap-2 px-4 py-3 font-medium transition-all border-b-2 -mb-px 
                                ${ activeTab === 'professor'
                                    ? 'border-gray-900 dark:border-white text-gray-900 dark:text-white'
                                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                            }`}>
                            <User size={20}/>
                            교수님 소개
                        </button>
                    </div>
                </div>

                {/* 탭 컨텐츠 */}
                {activeTab === 'lab' ? (
                    <LabIntro facilitiesImages={facilitiesImages} insideImages={insideImages} outcomeImages={outcomeImages}/>
                ) : (
                    <ProfessorIntro/>
                )}
            </div>
        </div>
    );
}