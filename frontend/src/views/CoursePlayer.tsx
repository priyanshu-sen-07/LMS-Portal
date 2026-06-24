import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, Circle, Play, ExternalLink, ArrowLeft, BookOpen, Terminal, ChevronDown, ChevronUp, MessageSquare, FolderPlus, Upload, Star } from 'lucide-react';
import ReactPlayer from 'react-player';
import API from '../api/client';

interface LectureResource { id: string; title: string; url: string; }
interface Lecture { id: string; title: string; videoUrl: string; durationInMinutes: number; order: number; resources: LectureResource[]; }
interface ResourceLink { id: string; label: string; url: string; }
interface Section { id: string; title: string; order: number; lectures: Lecture[]; resourceLinks: ResourceLink[]; }
interface Course { id: string; title: string; description: string; sections: Section[]; averageRating: number; totalReviewsCount: number; }

export default function CoursePlayer() {
    const { id } = useParamsValue();
    const navigate = useNavigate();
    const [course, setCourse] = useState<Course | null>(null);
    const [activeLecture, setActiveLecture] = useState<Lecture | null>(null);
    const [completedLectures, setCompletedLectures] = useState<string[]>([]);
    const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
    const [activeTab, setActiveTab] = useState<'overview' | 'resources' | 'discussion'>('overview');
    const [userRating, setUserRating] = useState<number | null>(null);
    const [eligibleLectures, setEligibleLectures] = useState<string[]>([]);
    const [openDrawers, setOpenDrawers] = useState<Record<string, boolean>>({});

    // FIX: Corrected type syntax from '|| null' to '| null' so the compiler can parse it perfectly
    const cleanId = (idValue: string | null | undefined) => (idValue ? idValue.toString().toLowerCase() : '');

    useEffect(() => {
        if (!id) return;

        API.get(`/course/${id}`)
            .then(res => {
                setCourse(res.data);
                if (res.data.sections?.length > 0) {
                    setOpenSections(prev => (Object.keys(prev).length === 0 ? { [res.data.sections[0].id]: true } : prev));
                    if (res.data.sections[0].lectures?.length > 0) {
                        setActiveLecture(current => current || res.data.sections[0].lectures[0]);
                    }
                }
            })
            .catch(err => console.error("Error reading course layouts:", err));

        API.get(`/progress/${id}`)
            .then(res => {
                const normalizedIds = Array.isArray(res.data)
                    ? res.data.map((item: any) => typeof item === 'string' ? cleanId(item) : cleanId(item.lectureId || item.id))
                    : [];
                setCompletedLectures(normalizedIds);
                setEligibleLectures(normalizedIds);
            })
            .catch(err => console.error("Error loading progress indexes:", err));
    }, [id]);

    const syncProgressMetrics = async () => {
        try {
            const res = await API.get(`/progress/${id}`);
            const normalizedIds = Array.isArray(res.data)
                ? res.data.map((item: any) => typeof item === 'string' ? cleanId(item) : cleanId(item.lectureId || item.id))
                : [];
            setCompletedLectures(normalizedIds);
            setEligibleLectures(prev => Array.from(new Set([...prev, ...normalizedIds])));
        } catch (err) { console.error(err); }
    };

    const handleVideoEnded = async () => {
        if (activeLecture && !completedLectures.includes(cleanId(activeLecture.id))) {
            await API.post('/progress/complete', { lectureId: activeLecture.id, markComplete: true });
            await syncProgressMetrics();
        }
    };

    const handleVideoProgress = async (progress: { played: number }) => {
        if (!activeLecture) return;
        const currentLectureId = cleanId(activeLecture.id);
        if (progress.played >= 0.90) {
            setEligibleLectures(prev => prev.includes(currentLectureId) ? prev : [...prev, currentLectureId]);
            if (!completedLectures.includes(currentLectureId)) {
                await API.post('/progress/complete', { lectureId: activeLecture.id, markComplete: true });
                await syncProgressMetrics();
            }
        }
    };

    const handleToggleManual = async (lectureId: string, currentStatus: boolean) => {
        const targetId = cleanId(lectureId);
        if (!eligibleLectures.includes(targetId)) {
            alert("🔒 Access Denied: Watch at least 90% of this video before checking it off!");
            return;
        }
        try {
            await API.post('/progress/complete', { lectureId: targetId, markComplete: !currentStatus });
            await syncProgressMetrics(); 
        } catch (err) { console.error(err); }
    };

    const toggleSection = (sectionId: string) => setOpenSections(prev => ({ ...prev, [sectionId]: !prev[sectionId] }));
    const toggleDrawer = (lectureId: string) => setOpenDrawers(prev => ({ ...prev, [lectureId]: !prev[lectureId] }));

    const courseLectureIds = course?.sections.flatMap(s => s.lectures.map(l => cleanId(l.id))) || [];
    const validCompletedCount = courseLectureIds.filter(lectureId => completedLectures.includes(lectureId)).length;
    const progressPercent = courseLectureIds.length > 0 ? Math.round((validCompletedCount / courseLectureIds.length) * 100) : 0;

    if (!course) return <div className="min-h-screen bg-[#0b0c0e] flex items-center justify-center text-gray-400">Loading your course player...</div>;

    const isYouTube = activeLecture?.videoUrl?.includes('youtube.com') || activeLecture?.videoUrl?.includes('youtu.be');

    return (
        <div className="flex flex-col h-screen w-full bg-[#0b0c0e] text-gray-100 font-sans antialiased overflow-hidden">
            <header className="h-16 w-full bg-[#0f1115] border-b border-gray-800/60 flex items-center justify-between px-8 shrink-0 z-10">
                <div className="flex items-center gap-4 overflow-hidden">
                    <button onClick={() => navigate('/dashboard')} className="p-2 bg-gray-800/40 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-white transition-all cursor-pointer">
                        <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div className="flex flex-col min-w-0">
                        <span className="text-[10px] font-semibold uppercase tracking-widest text-purple-400">Classroom Player</span>
                        <span className="text-sm font-medium text-gray-200 truncate max-w-xl">{course.title}</span>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <span className="text-[11px] font-bold tracking-wider text-emerald-400">{progressPercent}% Syllabus Completed</span>
                    <div className="w-24 bg-gray-800 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-gradient-to-r from-purple-500 to-emerald-400 h-full transition-all duration-500" style={{ width: `${progressPercent}%` }} />
                    </div>
                </div>
            </header>

            <div className="flex flex-col lg:flex-row flex-1 overflow-y-auto lg:overflow-hidden w-full h-full">
                <div className="w-full lg:w-3/4 flex flex-col h-auto lg:h-full bg-black border-b lg:border-b-0 border-gray-900">
                    <div className="w-full aspect-video bg-black relative flex items-center justify-center shadow-2xl max-h-[62vh]">
                        {activeLecture ? (
                            <div className="w-full h-full relative bg-black">
                                {isYouTube ? (
                                    <ReactPlayer key={activeLecture.id} url={activeLecture.videoUrl} controls={true} playing={false} playsInline={true} onEnded={handleVideoEnded} onProgress={handleVideoProgress} width="100%" height="100%" style={{ position: 'absolute', top: 0, left: 0 }} />
                                ) : (
                                    <video key={activeLecture.id} src={activeLecture.videoUrl} controls playsInline onEnded={handleVideoEnded} className="absolute top-0 left-0 w-full h-full object-contain bg-black" />
                                )}
                            </div>
                        ) : (
                            <div className="text-center p-6"><Play className="w-12 h-12 text-purple-500/30 mx-auto mb-3 animate-pulse" /></div>
                        )}
                    </div>
                    
                    <div className="flex-1 flex flex-col min-h-[300px] bg-[#0f1115]">
                        <div className="flex border-b border-gray-800/60 bg-[#0b0c0e]/40 px-8 gap-2">
                            {(['overview', 'resources', 'discussion'] as const).map((tab) => (
                                <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-3 text-xs font-bold tracking-wider uppercase border-b-2 relative -mb-[2px] cursor-pointer ${activeTab === tab ? 'border-purple-500 text-white' : 'border-transparent text-gray-500 hover:text-gray-300'}`}>{tab}</button>
                            ))}
                        </div>

                        <div className="flex-1 p-8 overflow-y-auto">
                            {activeTab === 'overview' && (
                                <div className="max-w-4xl space-y-6">
                                    <div className="space-y-3">
                                        <h2 className="text-base font-bold text-gray-200 flex items-center gap-2"><BookOpen className="w-4 h-4 text-purple-400" /> Course Description</h2>
                                        <p className="text-gray-400 text-sm leading-relaxed">{course.description}</p>
                                    </div>

                                    <div className="border-t border-gray-800/60 pt-6">
                                        <div className="bg-[#14171c] border border-gray-800/50 rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                            <div>
                                                <h3 className="text-sm font-bold text-gray-200">How do you rate this learning path?</h3>
                                                <p className="text-xs text-gray-500 mt-0.5">Current overall baseline index: <span className="text-amber-400 font-bold">{course.averageRating} ★</span> ({course.totalReviewsCount} student logs)</p>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <button key={star} type="button" onClick={async () => {
                                                        try {
                                                            await API.post('/course/rate', { courseId: course.id, rating: star });
                                                            setUserRating(star);
                                                            alert(`Thank you! Logged your ${star}-Star evaluation cleanly.`);
                                                            window.location.reload();
                                                        } catch (err) { console.error(err); }
                                                    }} className={`transition-all transform hover:scale-110 cursor-pointer ${star <= (userRating || Math.round(course.averageRating)) ? 'text-amber-400' : 'text-gray-700 hover:text-amber-300'}`}><Star className={`w-6 h-6 ${star <= (userRating || Math.round(course.averageRating)) ? 'fill-current' : ''}`} /></button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'resources' && (
                                <div className="max-w-3xl space-y-4">
                                    <h2 className="text-base font-bold text-gray-200 flex items-center gap-2"><Terminal className="w-4 h-4 text-emerald-400" /> Sandboxes & Assets</h2>
                                    <div className="grid grid-cols-1 gap-3">
                                        {course.sections.flatMap(s => s.resourceLinks || []).map((link, idx) => (
                                            <a key={idx} href={link.url} target="_blank" rel="noreferrer" className="flex items-center justify-between p-4 bg-[#14171c] hover:bg-[#1a1e26] border border-gray-800/60 rounded-xl group transition-all">
                                                <div className="flex items-center gap-3 truncate">
                                                    <div className="p-2 bg-purple-500/10 text-purple-400 rounded-lg"><ExternalLink className="w-4 h-4" /></div>
                                                    <span className="text-sm font-medium text-gray-300 truncate">{link.label}</span>
                                                </div>
                                                <span className="text-xs text-purple-400 group-hover:underline shrink-0 pl-2">Open Link &rarr;</span>
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {activeTab === 'discussion' && (
                                <div className="text-center py-8 max-w-md mx-auto">
                                    <MessageSquare className="w-8 h-8 text-gray-700 mx-auto mb-2" />
                                    <h3 className="text-sm font-bold text-gray-400">Classroom Space Forum</h3>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="w-full lg:w-1/4 bg-[#0f1115] border-t lg:border-t-0 lg:border-l border-gray-800/60 flex flex-col h-[50vh] lg:h-full overflow-hidden shrink-0">
                    <div className="p-4 border-b border-gray-800/60 bg-[#0b0c0e] shrink-0 flex items-center justify-between">
                        <h2 className="text-xs font-black uppercase tracking-wider text-gray-400">Course Architecture</h2>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto divide-y divide-gray-800/40">
                        {course.sections.map((section) => {
                            const sectionLectures = section.lectures || [];
                            const completedInSection = sectionLectures.filter(l => completedLectures.includes(cleanId(l.id))).length;
                            const totalSectionDuration = sectionLectures.reduce((acc, l) => acc + l.durationInMinutes, 0);
                            const isSectionExpanded = !!openSections[section.id];

                            return (
                                <div key={section.id} className="bg-[#0b0c0e]/20">
                                    <button onClick={() => toggleSection(section.id)} className="w-full p-4 text-left hover:bg-[#14171c]/40 flex items-start justify-between gap-3 transition-colors group cursor-pointer">
                                        <div className="space-y-1 min-w-0">
                                            <h3 className="text-xs font-bold text-gray-200 group-hover:text-purple-400 transition-colors leading-snug">{section.title}</h3>
                                            <div className="text-[10px] text-gray-500 font-medium flex items-center gap-1.5">
                                                <span>{completedInSection}/{sectionLectures.length} completed</span>
                                                <span className="w-1 h-1 rounded-full bg-gray-700" />
                                                <span>{totalSectionDuration} min</span>
                                            </div>
                                        </div>
                                        <div className="text-gray-500 mt-0.5 shrink-0">
                                            {isSectionExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                        </div>
                                    </button>
                                    
                                    {isSectionExpanded && (
                                        <div className="bg-[#0b0c0e]/60 border-t border-gray-900/40 divide-y divide-gray-900/20">
                                            {sectionLectures.map((lecture) => {
                                                const currentLectureId = cleanId(lecture.id);
                                                const isCompleted = completedLectures.includes(currentLectureId);
                                                const isActive = cleanId(activeLecture?.id) === currentLectureId;
                                                const isDrawerOpen = !!openDrawers[lecture.id];
                                                const hasResources = lecture.resources && lecture.resources.length > 0;

                                                return (
                                                    <div key={lecture.id} className="flex flex-col border-b border-gray-900/40">
                                                        <div onClick={() => setActiveLecture(lecture)} className={`flex items-start justify-between gap-3.5 p-4 pl-6 hover:bg-[#14171c]/80 cursor-pointer transition-all relative ${isActive ? 'bg-[#181b22] before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-purple-500' : ''}`}>
                                                            <div className="flex items-start gap-3.5 min-w-0 flex-1">
                                                                <button onClick={(e) => { e.stopPropagation(); handleToggleManual(lecture.id, isCompleted); }} className="mt-0.5 shrink-0 text-gray-500 hover:text-purple-400 transition-colors cursor-pointer">
                                                                    {isCompleted ? <CheckCircle2 className="w-4 h-4 text-emerald-400 fill-emerald-500/10 shadow-sm" /> : <Circle className="w-4 h-4 text-gray-700" />}
                                                                </button>
                                                                <div className="flex flex-col gap-1 min-w-0">
                                                                    <p className={`text-xs leading-relaxed font-medium transition-colors ${isActive ? 'text-purple-400 font-bold' : 'text-gray-400'}`}>{lecture.title}</p>
                                                                    <span className="text-[10px] text-gray-600 font-semibold flex items-center gap-1"><Play className="w-2.5 h-2.5" /> {lecture.durationInMinutes} min</span>
                                                                </div>
                                                            </div>
                                                            {hasResources && (
                                                                <button onClick={(e) => { e.stopPropagation(); toggleDrawer(lecture.id); }} className="px-2.5 py-1 bg-[#1c1f26] hover:bg-[#252a33] border border-purple-500/30 text-purple-400 rounded-md text-[10px] font-bold flex items-center gap-1 shadow-md">
                                                                    <FolderPlus className="w-3 h-3" /> <span>Resources</span> <ChevronDown className={`w-2.5 h-2.5 transition-transform ${isDrawerOpen ? 'rotate-180' : ''}`} />
                                                                </button>
                                                            )}
                                                        </div>
                                                        {hasResources && isDrawerOpen && (
                                                            <div className="bg-[#0b0c0e]/90 border-t border-gray-900/60 px-6 py-2 divide-y divide-gray-800/40">
                                                                {lecture.resources.map((resource: any) => (
                                                                    <a key={resource.id} href={resource.url} target="_blank" rel="noreferrer" className="flex items-center gap-2.5 py-2 text-[11px] text-gray-400 hover:text-purple-400 transition-colors group">
                                                                        <Upload className="w-3 h-3 text-gray-600" /> <span className="truncate font-medium underline decoration-gray-800">{resource.title}</span>
                                                                    </a>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}

function useParamsValue() { return useParams() as { id: string }; }