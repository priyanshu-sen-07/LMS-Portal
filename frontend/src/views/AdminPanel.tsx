// import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { Film, FolderPlus, ArrowLeft, LayoutGrid, Trash2, Video, ListTree, Link2, FileDown, PlusCircle, Users, Clock } from 'lucide-react';
// import * as signalR from '@microsoft/signalr';
// import API from '../api/client';

// interface Course { id: string; title: string; category: string; description: string; imageUrl?: string; }
// interface StudentProgress { studentName: string; studentEmail: string; courseTitle: string; progressPercent: number; formattedTimeSpent: string; completedCount: number; totalCount: number; }

// export default function AdminPanel() {
//     const navigate = useNavigate();
//     const [courses, setCourses] = useState<Course[]>([]);
//     const [selectedCourseId, setSelectedCourseId] = useState('');
//     const [studentProgressList, setStudentProgressList] = useState<StudentProgress[]>([]);

//     const [courseTitle, setCourseTitle] = useState('');
//     const [courseDesc, setCourseDesc] = useState('');
//     const [courseCat, setCourseCat] = useState(''); 
//     const [courseImg, setCourseImg] = useState('');

//     const [sectionTitle, setSectionTitle] = useState('');
//     const [sectionOrder, setSectionOrder] = useState(1);

//     const [lectureTitle, setLectureTitle] = useState('');
//     const [videoUrl, setVideoUrl] = useState('');
//     const [duration, setDuration] = useState(10);
//     const [lectureOrder, setLectureOrder] = useState(1);
//     const [targetSectionId, setTargetSectionId] = useState('');

//     const [resourceTargetLectureId, setResourceTargetLectureId] = useState('');
//     const [resourceTitle, setResourceTitle] = useState('');
//     const [resourceUrl, setResourceUrl] = useState('');
    
//     const [sectionsList, setSectionsList] = useState<any[]>([]);

//     useEffect(() => {
//         fetchCourses();
//         fetchStudentProgress();

//         // Establish real-time connection connection framework
//         const connection = new signalR.HubConnectionBuilder()
//             .withUrl("http://localhost:5134/progressHub")
//             .withAutomaticReconnect()
//             .build();

//         connection.start()
//             .then(() => {
//                 connection.on("ReceiveProgressUpdate", () => {
//                     fetchStudentProgress();
//                 });
//             })
//             .catch(err => console.error("Admin SignalR failed to initiate link layer:", err));

//         return () => {
//             connection.stop();
//         };
//     }, []);

//     const allLecturesAvailable = sectionsList.flatMap(s => s.lectures || []);

//     useEffect(() => {
//         if (allLecturesAvailable.length > 0) {
//             const keysIds = allLecturesAvailable.map(l => l.id);
//             if (!keysIds.includes(resourceTargetLectureId)) {
//                 setResourceTargetLectureId(allLecturesAvailable[allLecturesAvailable.length - 1].id);
//             }
//         } else {
//             setResourceTargetLectureId('');
//         }
//     }, [sectionsList, allLecturesAvailable]);

//     const fetchCourses = async (selectIdToLoad?: string) => {
//         try {
//             const res = await API.get('/course');
//             setCourses(res.data);
//             if (res.data.length > 0) {
//                 const targetId = selectIdToLoad || res.data[0].id;
//                 setSelectedCourseId(targetId);
//                 loadCourseSections(targetId);
//             } else {
//                 setSelectedCourseId(''); setSectionsList([]); setTargetSectionId(''); setResourceTargetLectureId('');
//             }
//         } catch (err) { console.error(err); }
//     };

//     const fetchStudentProgress = async () => {
//         try {
//             const res = await API.get('/course/admin/user-progress');
//             setStudentProgressList(res.data);
//         } catch (err) { console.error(err); }
//     };

//     const loadCourseSections = async (courseId: string) => {
//         if (!courseId) return;
//         try {
//             const res = await API.get(`/course/${courseId}`);
//             let sections = res.data.sections || [];
//             sections = sections.sort((a: any, b: any) => a.order - b.order).map((s: any) => {
//                 if (s.lectures) s.lectures = s.lectures.sort((x: any, y: any) => x.order - y.order);
//                 return s;
//             });
//             setSectionsList(sections);
//             setTargetSectionId(sections.length > 0 ? sections[0].id : '');
//         } catch (err) { console.error(err); }
//     };

//     const handleCourseChange = (courseId: string) => {
//         setSelectedCourseId(courseId); setResourceTargetLectureId(''); loadCourseSections(courseId);
//     };

//     const handleCreateCourse = async (e: React.FormEvent) => {
//         e.preventDefault();
//         try {
//             const res = await API.post('/course', { title: courseTitle, description: courseDesc, category: courseCat || "General", imageUrl: courseImg });
//             alert('Course path provisioned successfully!');
//             setCourseTitle(''); setCourseDesc(''); setCourseCat(''); setCourseImg('');
//             await fetchCourses(res.data?.id);
//             await fetchStudentProgress();
//         } catch (err) { alert('Failed to author course container node.'); }
//     };

//     const handleAddSection = async (e: React.FormEvent) => {
//         e.preventDefault();
//         try {
//             await API.post('/course/section', { title: sectionTitle, order: Number(sectionOrder), courseId: selectedCourseId });
//             alert('Module added!'); setSectionTitle(''); setSectionOrder(prev => prev + 1);
//             await loadCourseSections(selectedCourseId);
//         } catch (err) { alert('Failed to extend section.'); }
//     };

//     const handleAddLecture = async (e: React.FormEvent) => {
//         e.preventDefault();
//         try {
//             const res = await API.post('/course/lecture', { title: lectureTitle, videoUrl: videoUrl, durationInMinutes: Number(duration), order: Number(lectureOrder), sectionId: targetSectionId });
//             alert('Lecture linked!'); setLectureTitle(''); setVideoUrl(''); setLectureOrder(prev => prev + 1);
//             if (res.data?.id) setResourceTargetLectureId(res.data.id);
//             await loadCourseSections(selectedCourseId);
//             await fetchStudentProgress();
//         } catch (err) { alert('Failed to bind lecture.'); }
//     };

//     const handleAttachResource = async (e: React.FormEvent) => {
//         e.preventDefault();
//         if (!resourceTargetLectureId) return;
//         try {
//             await API.post('/course/lecture/resource', { title: resourceTitle, url: resourceUrl, lectureId: resourceTargetLectureId });
//             alert('Resource attached!'); setResourceTitle(''); setResourceUrl('');
//             await loadCourseSections(selectedCourseId);
//         } catch (err) { alert('Failed to bind reference resource.'); }
//     };

//     const handleDeleteCourse = async (courseId: string) => {
//         if (!window.confirm("Purge course path entirely from PostgreSQL?")) return;
//         try { 
//             await API.delete(`/course/${courseId}`); 
//             alert('Purged.'); 
//             await fetchCourses(); 
//             await fetchStudentProgress();
//         } catch (err) { alert('Failed.'); }
//     };

//     const handleDeleteSection = async (sectionId: string) => {
//         if (!window.confirm("Drop section module?")) return;
//         try { await API.delete(`/course/section/${sectionId}`); await loadCourseSections(selectedCourseId); } catch (err) { alert('Failed.'); }
//     };

//     const handleDeleteLecture = async (lectureId: string) => {
//         if (!window.confirm("Remove video asset?")) return;
//         try { 
//             await API.delete(`/course/lecture/${lectureId}`); 
//             await loadCourseSections(selectedCourseId); 
//             await fetchStudentProgress();
//         } catch (err) { alert('Failed.'); }
//     };

//     return (
//         <div className="min-h-screen bg-[#0b0c0e] text-gray-100 font-sans antialiased overflow-x-hidden pb-24">
//             <header className="h-16 bg-[#0f1115] border-b border-gray-800/60 flex items-center justify-between px-8 sticky top-0 z-50">
//                 <div className="flex items-center gap-4">
//                     <button onClick={() => navigate('/dashboard')} className="p-2 bg-gray-800/40 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-white transition-all cursor-pointer"><ArrowLeft className="w-4 h-4" /></button>
//                     <div className="flex flex-col">
//                         <span className="text-xs font-semibold uppercase tracking-widest text-purple-400">Management Tier</span>
//                         <span className="text-sm font-medium text-gray-200">Global LMS Content Creator Studio</span>
//                     </div>
//                 </div>
//             </header>

//             <main className="max-w-7xl mx-auto px-4 sm:px-8 mt-8 space-y-12">
//                 <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//                     <div className="bg-[#0f1115] border border-gray-800/60 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
//                         <form onSubmit={handleCreateCourse} className="space-y-4 w-full">
//                             <div className="flex items-center gap-3 border-b border-gray-800/60 pb-3 mb-2"><LayoutGrid className="w-5 h-5 text-purple-400" /><h2 className="text-base font-bold tracking-wide">1. Provision New Course</h2></div>
//                             <div>
//                                 <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Course Title</label>
//                                 <input value={courseTitle} onChange={e => setCourseTitle(e.target.value)} type="text" className="w-full bg-[#14171c] border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:border-purple-500 focus:outline-none" placeholder="e.g., Master Advanced C# Patterns" required />
//                             </div>
//                             <div>
//                                 <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Description Summary</label>
//                                 <textarea value={courseDesc} onChange={e => setCourseDesc(e.target.value)} className="w-full bg-[#14171c] border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:border-purple-500 focus:outline-none" rows={2} placeholder="Summary details..." required />
//                             </div>
//                             <div>
//                                 <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Cover Thumbnail URL</label>
//                                 <input value={courseImg} onChange={e => setCourseImg(e.target.value)} type="text" className="w-full bg-[#14171c] border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:border-purple-500 focus:outline-none" placeholder="https://images.unsplash.com/..." />
//                             </div>
//                             <div>
//                                 <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Domain Category</label>
//                                 <input value={courseCat} onChange={e => setCourseCat(e.target.value)} type="text" className="w-full bg-[#14171c] border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:border-purple-500 focus:outline-none" placeholder="e.g., frontend, cloud" required />
//                             </div>
//                             <button type="submit" className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold text-xs py-3 rounded-xl flex items-center justify-center gap-2 mt-4 cursor-pointer"><PlusCircle className="w-4 h-4" /><span>Publish Course Node</span></button>
//                         </form>
//                     </div>

//                     <div className="bg-[#0f1115] border border-gray-800/60 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
//                         <form onSubmit={handleAddSection} className="space-y-4 w-full">
//                             <div className="flex items-center gap-3 border-b border-gray-800/60 pb-3 mb-2"><FolderPlus className="w-5 h-5 text-indigo-400" /><h2 className="text-base font-bold tracking-wide">2. Create Module Section</h2></div>
//                             <div>
//                                 <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Target Course Scope</label>
//                                 <select value={selectedCourseId} onChange={e => handleCourseChange(e.target.value)} className="w-full bg-[#14171c] border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:outline-none cursor-pointer">
//                                     {courses.length === 0 ? <option disabled>-- Create a course path first --</option> : courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
//                                 </select>
//                             </div>
//                             <div>
//                                 <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Section Module Name</label>
//                                 <input value={sectionTitle} onChange={e => setSectionTitle(e.target.value)} type="text" className="w-full bg-[#14171c] border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:outline-none" placeholder="e.g., Section 2: Advanced Design Patterns" required />
//                             </div>
//                             <div>
//                                 <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Sort Index</label>
//                                 <input value={sectionOrder} onChange={e => setSectionOrder(Number(e.target.value))} type="number" className="w-full bg-[#14171c] border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:outline-none" required />
//                             </div>
//                             <button type="submit" disabled={courses.length === 0} className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 disabled:opacity-30 text-white font-semibold text-xs py-3 rounded-xl flex items-center justify-center gap-2 mt-4 cursor-pointer"><PlusCircle className="w-4 h-4" /><span>Inject Module Node</span></button>
//                         </form>
//                     </div>

//                     <div className="bg-[#0f1115] border border-gray-800/60 rounded-2xl p-6 shadow-xl flex flex-col justify-between gap-6">
//                         <form onSubmit={handleAddLecture} className="space-y-3 w-full">
//                             <div className="flex items-center gap-3 border-b border-gray-800/60 pb-3"><Film className="w-5 h-5 text-emerald-400" /><h2 className="text-base font-bold tracking-wide">3. Upload Lecture Assets</h2></div>
//                             <div>
//                                 <select value={targetSectionId} onChange={e => setTargetSectionId(e.target.value)} className="w-full bg-[#14171c] border border-gray-800 rounded-xl p-2 text-xs text-gray-200 focus:outline-none cursor-pointer">
//                                     {sectionsList.length === 0 ? <option disabled>-- No sections found --</option> : sectionsList.map((s: any) => <option key={s.id} value={s.id}>{s.title}</option>)}
//                                 </select>
//                             </div>
//                             <div>
//                                 <input value={lectureTitle} onChange={e => setLectureTitle(e.target.value)} type="text" className="w-full bg-[#14171c] border border-gray-800 rounded-xl p-2 text-xs text-gray-200 focus:outline-none" placeholder="e.g., 01. Singleton Deep Dive" required />
//                             </div>
//                             <div>
//                                 <input value={videoUrl} onChange={e => setVideoUrl(e.target.value)} type="text" className="w-full bg-[#14171c] border border-gray-800 rounded-xl p-2 text-xs text-gray-200 focus:outline-none" placeholder="https://www.youtube.com/watch?v=..." required />
//                             </div>
//                             <div className="grid grid-cols-2 gap-3">
//                                 <input value={duration} onChange={e => setDuration(Number(e.target.value))} type="number" className="w-full bg-[#14171c] border border-gray-800 rounded-xl p-2 text-xs text-gray-200" required />
//                                 <input value={lectureOrder} onChange={e => setLectureOrder(Number(e.target.value))} type="number" className="w-full bg-[#14171c] border border-gray-800 rounded-xl p-2 text-xs text-gray-200" required />
//                             </div>
//                             <button type="submit" disabled={sectionsList.length === 0} className="w-full bg-emerald-600 text-white font-semibold text-[11px] py-2 rounded-xl cursor-pointer">Link Video Asset</button>
//                         </form>

//                         <form onSubmit={handleAttachResource} className="space-y-3 pt-4 border-t border-gray-800/80 w-full">
//                             <div className="flex items-center gap-3 pb-1"><Link2 className="w-4 h-4 text-purple-400" /><h3 className="text-xs font-black uppercase tracking-wider text-purple-400">Attach Reference Resources</h3></div>
//                             <select value={resourceTargetLectureId} onChange={e => setResourceTargetLectureId(e.target.value)} className="w-full bg-[#14171c] border border-gray-800 rounded-xl p-2 text-xs text-gray-200 cursor-pointer">
//                                 {allLecturesAvailable.length === 0 ? <option disabled>-- No video lectures found --</option> : allLecturesAvailable.map((l: any) => <option key={l.id} value={l.id}>{l.title}</option>)}
//                             </select>
//                             <input value={resourceTitle} onChange={e => setResourceTitle(e.target.value)} type="text" className="w-full bg-[#14171c] border border-gray-800 rounded-xl p-2 text-xs text-gray-200" placeholder="e.g., source-code.zip" required />
//                             <input value={resourceUrl} onChange={e => setResourceUrl(e.target.value)} type="text" className="w-full bg-[#14171c] border border-gray-800 rounded-xl p-2 text-xs text-gray-200" placeholder="https://github.com/..." required />
//                             <button type="submit" disabled={allLecturesAvailable.length === 0} className="w-full bg-purple-600 text-white font-semibold text-[11px] py-2 rounded-xl flex items-center justify-center gap-1.5 shadow-md"><FileDown className="w-3.5 h-3.5" /><span>Inject Reference Link</span></button>
//                         </form>
//                     </div>
//                 </div>

//                 <section className="bg-[#0f1115] border border-gray-800/60 rounded-2xl p-6 shadow-xl w-full">
//                     <div className="flex items-center gap-3 border-b border-gray-800/60 pb-4 mb-6">
//                         <Users className="w-5 h-5 text-purple-400" />
//                         <div>
//                             <h2 className="text-base font-bold tracking-wide">Student Progress & Learning Telemetry</h2>
//                             <p className="text-xs text-gray-400 mt-0.5">Track live progress percentages and total time spent per user.</p>
//                         </div>
//                     </div>

//                     <div className="overflow-x-auto rounded-xl border border-gray-800/40">
//                         <table className="w-full text-left border-collapse text-xs">
//                             <thead>
//                                 <tr className="bg-[#14171c] text-gray-400 font-bold border-b border-gray-800/60">
//                                     <th className="p-4">Student</th>
//                                     <th className="p-4">Enrolled Course</th>
//                                     <th className="p-4">Completion Bar</th>
//                                     <th className="p-4">Time Spent</th>
//                                 </tr>
//                             </thead>
//                             <tbody className="divide-y divide-gray-800/30">
//                                 {studentProgressList.map((progress, idx) => (
//                                     <tr key={idx} className="hover:bg-[#14171c]/30 transition-colors">
//                                         <td className="p-4">
//                                             <p className="font-bold text-gray-200">{progress.studentName}</p>
//                                             <span className="text-[10px] text-gray-500 font-medium">{progress.studentEmail}</span>
//                                         </td>
//                                         <td className="p-4 font-medium text-gray-300">{progress.courseTitle}</td>
//                                         <td className="p-4">
//                                             <div className="flex items-center gap-3 min-w-[150px]">
//                                                 <div className="flex-1 bg-gray-800 h-1.5 rounded-full overflow-hidden">
//                                                     <div className="bg-purple-500 h-full rounded-full" style={{ width: `${progress.progressPercent}%` }} />
//                                                 </div>
//                                                 <span className="font-bold text-purple-400 shrink-0">{progress.progressPercent}%</span>
//                                                 <span className="text-[10px] text-gray-500 whitespace-nowrap">({progress.completedCount}/{progress.totalCount} items)</span>
//                                             </div>
//                                         </td>
//                                         <td className="p-4">
//                                             <div className="flex items-center gap-1.5 font-mono text-emerald-400 font-bold bg-emerald-500/5 px-2.5 py-1 rounded-lg border border-emerald-500/10 w-fit">
//                                                 <Clock className="w-3.5 h-3.5" />
//                                                 <span>{progress.formattedTimeSpent}</span>
//                                             </div>
//                                         </td>
//                                     </tr>
//                                 ))}
//                                 {studentProgressList.length === 0 && (
//                                     <tr>
//                                         <td colSpan={4} className="text-center py-8 text-gray-500 italic">No student tracking parameters logs found inside database layer.</td>
//                                     </tr>
//                                 )}
//                             </tbody>
//                         </table>
//                     </div>
//                 </section>

//                 <section className="bg-[#0f1115] border border-gray-800/60 rounded-2xl p-6 shadow-xl w-full">
//                     <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-gray-800/60 pb-4 mb-6 gap-4">
//                         <div className="flex items-center gap-3">
//                             <ListTree className="w-5 h-5 text-purple-400" />
//                             <div><h2 className="text-base font-bold tracking-wide">Curriculum Registry Tree Explorer</h2></div>
//                         </div>
//                         <div className="flex items-center gap-3 w-full sm:w-auto">
//                             <select value={selectedCourseId} onChange={e => handleCourseChange(e.target.value)} className="bg-[#14171c] border border-gray-800 rounded-xl px-4 py-2 text-xs text-gray-200 cursor-pointer">
//                                 {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
//                             </select>
//                             {selectedCourseId && <button type="button" onClick={() => handleDeleteCourse(selectedCourseId)} className="p-2 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-xl shadow-md transition-all"><Trash2 className="w-3.5 h-3.5" /></button>}
//                         </div>
//                     </div>

//                     <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
//                         {sectionsList.map((section) => (
//                             <div key={section.id} className="bg-[#14171c]/40 border border-gray-800/40 rounded-xl overflow-hidden">
//                                 <div className="bg-[#14171c]/80 px-4 py-3 flex items-center justify-between border-b border-gray-800/40">
//                                     <div><h4 className="text-xs font-bold text-gray-200">{section.title}</h4></div>
//                                     <button type="button" onClick={() => handleDeleteSection(section.id)} className="text-gray-500 hover:text-red-400 p-1.5"><Trash2 className="w-3.5 h-3.5" /></button>
//                                 </div>
//                                 <div className="divide-y divide-gray-900/30">
//                                     {section.lectures?.map((lecture: any) => (
//                                         <div key={lecture.id} className="px-6 py-3 flex items-center justify-between hover:bg-[#1c1f26]/30">
//                                             <div className="flex items-center gap-3 min-w-0">
//                                                 <Video className="w-3.5 h-3.5 text-gray-600 shrink-0" />
//                                                 <div className="min-w-0">
//                                                     <p className="text-xs font-medium text-gray-300 truncate">{lecture.title}</p>
//                                                     <span className="text-[10px] text-gray-600">{lecture.durationInMinutes} mins | <span className="font-mono text-gray-500">{lecture.videoUrl}</span></span>
//                                                 </div>
//                                             </div>
//                                             <button type="button" onClick={() => handleDeleteLecture(lecture.id)} className="text-gray-600 hover:text-red-400 p-1"><Trash2 className="w-3 h-3" /></button>
//                                         </div>
//                                     ))}
//                                 </div>
//                             </div>
//                         ))}
//                     </div>
//                 </section>
//             </main>
//         </div>
//     );
// }




import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Film, FolderPlus, ArrowLeft, LayoutGrid, Trash2, Video, ListTree, Link2, FileDown, PlusCircle, Users, Clock, LogOut } from 'lucide-react';
import * as signalR from '@microsoft/signalr';
import API from '../api/client';

interface Course { id: string; title: string; category: string; description: string; imageUrl?: string; }
interface StudentProgress { studentName: string; studentEmail: string; courseTitle: string; progressPercent: number; formattedTimeSpent: string; completedCount: number; totalCount: number; }

export default function AdminPanel() {
    const navigate = useNavigate();
    const [courses, setCourses] = useState<Course[]>([]);
    const [selectedCourseId, setSelectedCourseId] = useState('');
    const [studentProgressList, setStudentProgressList] = useState<StudentProgress[]>([]);

    const [courseTitle, setCourseTitle] = useState('');
    const [courseDesc, setCourseDesc] = useState('');
    const [courseCat, setCourseCat] = useState(''); 
    const [courseImg, setCourseImg] = useState('');

    const [sectionTitle, setSectionTitle] = useState('');
    const [sectionOrder, setSectionOrder] = useState(1);

    const [lectureTitle, setLectureTitle] = useState('');
    const [videoUrl, setVideoUrl] = useState('');
    const [duration, setDuration] = useState(10);
    const [lectureOrder, setLectureOrder] = useState(1);
    const [targetSectionId, setTargetSectionId] = useState('');

    const [resourceTargetLectureId, setResourceTargetLectureId] = useState('');
    const [resourceTitle, setResourceTitle] = useState('');
    const [resourceUrl, setResourceUrl] = useState('');
    
    const [sectionsList, setSectionsList] = useState<any[]>([]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    useEffect(() => {
        fetchCourses();
        fetchStudentProgress();

        // Establish real-time connection connection framework
        const connection = new signalR.HubConnectionBuilder()
            .withUrl("http://localhost:5134/progressHub")
            .withAutomaticReconnect()
            .build();

        connection.start()
            .then(() => {
                connection.on("ReceiveProgressUpdate", () => {
                    fetchStudentProgress();
                });
            })
            .catch(err => console.error("Admin SignalR failed to initiate link layer:", err));

        return () => {
            connection.stop();
        };
    }, []);

    const allLecturesAvailable = sectionsList.flatMap(s => s.lectures || []);

    useEffect(() => {
        if (allLecturesAvailable.length > 0) {
            const keysIds = allLecturesAvailable.map(l => l.id);
            if (!keysIds.includes(resourceTargetLectureId)) {
                setResourceTargetLectureId(allLecturesAvailable[allLecturesAvailable.length - 1].id);
            }
        } else {
            setResourceTargetLectureId('');
        }
    }, [sectionsList, allLecturesAvailable]);

    const fetchCourses = async (selectIdToLoad?: string) => {
        try {
            const res = await API.get('/course');
            setCourses(res.data);
            if (res.data.length > 0) {
                const targetId = selectIdToLoad || res.data[0].id;
                setSelectedCourseId(targetId);
                loadCourseSections(targetId);
            } else {
                setSelectedCourseId(''); setSectionsList([]); setTargetSectionId(''); setResourceTargetLectureId('');
            }
        } catch (err) { console.error(err); }
    };

    const fetchStudentProgress = async () => {
        try {
            const res = await API.get('/course/admin/user-progress');
            setStudentProgressList(res.data);
        } catch (err) { console.error(err); }
    };

    const loadCourseSections = async (courseId: string) => {
        if (!courseId) return;
        try {
            const res = await API.get(`/course/${courseId}`);
            let sections = res.data.sections || [];
            sections = sections.sort((a: any, b: any) => a.order - b.order).map((s: any) => {
                if (s.lectures) s.lectures = s.lectures.sort((x: any, y: any) => x.order - y.order);
                return s;
            });
            setSectionsList(sections);
            setTargetSectionId(sections.length > 0 ? sections[0].id : '');
        } catch (err) { console.error(err); }
    };

    const handleCourseChange = (courseId: string) => {
        setSelectedCourseId(courseId); setResourceTargetLectureId(''); loadCourseSections(courseId);
    };

    const handleCreateCourse = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await API.post('/course', { title: courseTitle, description: courseDesc, category: courseCat || "General", imageUrl: courseImg });
            alert('Course path provisioned successfully!');
            setCourseTitle(''); setCourseDesc(''); setCourseCat(''); setCourseImg('');
            await fetchCourses(res.data?.id);
            await fetchStudentProgress();
        } catch (err) { alert('Failed to author course container node.'); }
    };

    const handleAddSection = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await API.post('/course/section', { title: sectionTitle, order: Number(sectionOrder), courseId: selectedCourseId });
            alert('Module added!'); setSectionTitle(''); setSectionOrder(prev => prev + 1);
            await loadCourseSections(selectedCourseId);
        } catch (err) { alert('Failed to extend section.'); }
    };

    const handleAddLecture = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await API.post('/course/lecture', { title: lectureTitle, videoUrl: videoUrl, durationInMinutes: Number(duration), order: Number(lectureOrder), sectionId: targetSectionId });
            alert('Lecture linked!'); setLectureTitle(''); setVideoUrl(''); setLectureOrder(prev => prev + 1);
            if (res.data?.id) setResourceTargetLectureId(res.data.id);
            await loadCourseSections(selectedCourseId);
            await fetchStudentProgress();
        } catch (err) { alert('Failed to bind lecture.'); }
    };

    const handleAttachResource = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!resourceTargetLectureId) return;
        try {
            await API.post('/course/lecture/resource', { title: resourceTitle, url: resourceUrl, lectureId: resourceTargetLectureId });
            alert('Resource attached!'); setResourceTitle(''); setResourceUrl('');
            await loadCourseSections(selectedCourseId);
        } catch (err) { alert('Failed to bind reference resource.'); }
    };

    const handleDeleteCourse = async (courseId: string) => {
        if (!window.confirm("Purge course path entirely from PostgreSQL?")) return;
        try { 
            await API.delete(`/course/${courseId}`); 
            alert('Purged.'); 
            await fetchCourses(); 
            await fetchStudentProgress();
        } catch (err) { alert('Failed.'); }
    };

    const handleDeleteSection = async (sectionId: string) => {
        if (!window.confirm("Drop section module?")) return;
        try { await API.delete(`/course/section/${sectionId}`); await loadCourseSections(selectedCourseId); } catch (err) { alert('Failed.'); }
    };

    const handleDeleteLecture = async (lectureId: string) => {
        if (!window.confirm("Remove video asset?")) return;
        try { 
            await API.delete(`/course/lecture/${lectureId}`); 
            await loadCourseSections(selectedCourseId); 
            await fetchStudentProgress();
        } catch (err) { alert('Failed.'); }
    };

    return (
        <div className="min-h-screen bg-[#0b0c0e] text-gray-100 font-sans antialiased overflow-x-hidden pb-24">
            <header className="h-16 bg-[#0f1115] border-b border-gray-800/60 flex items-center justify-between px-8 sticky top-0 z-50">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/dashboard')} className="p-2 bg-gray-800/40 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-white transition-all cursor-pointer"><ArrowLeft className="w-4 h-4" /></button>
                    <div className="flex flex-col">
                        <span className="text-xs font-semibold uppercase tracking-widest text-purple-400">Management Tier</span>
                        <span className="text-sm font-medium text-gray-200">Global LMS Content Creator Studio</span>
                    </div>
                </div>

                <button 
                    onClick={handleLogout} 
                    className="flex items-center gap-2 px-3 py-1.5 bg-red-500/10 hover:bg-red-500 hover:text-white text-red-400 text-xs font-bold rounded-xl transition-all border border-red-500/20 cursor-pointer shadow-md"
                >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                </button>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-8 mt-8 space-y-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="bg-[#0f1115] border border-gray-800/60 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
                        <form onSubmit={handleCreateCourse} className="space-y-4 w-full">
                            <div className="flex items-center gap-3 border-b border-gray-800/60 pb-3 mb-2"><LayoutGrid className="w-5 h-5 text-purple-400" /><h2 className="text-base font-bold tracking-wide">1. Provision New Course</h2></div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Course Title</label>
                                <input value={courseTitle} onChange={e => setCourseTitle(e.target.value)} type="text" className="w-full bg-[#14171c] border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:border-purple-500 focus:outline-none" placeholder="e.g., Master Advanced C# Patterns" required />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Description Summary</label>
                                <textarea value={courseDesc} onChange={e => setCourseDesc(e.target.value)} className="w-full bg-[#14171c] border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:border-purple-500 focus:outline-none" rows={2} placeholder="Summary details..." required />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Cover Thumbnail URL</label>
                                <input value={courseImg} onChange={e => setCourseImg(e.target.value)} type="text" className="w-full bg-[#14171c] border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:border-purple-500 focus:outline-none" placeholder="https://images.unsplash.com/..." />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Domain Category</label>
                                <input value={courseCat} onChange={e => setCourseCat(e.target.value)} type="text" className="w-full bg-[#14171c] border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:border-purple-500 focus:outline-none" placeholder="e.g., frontend, cloud" required />
                            </div>
                            <button type="submit" className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold text-xs py-3 rounded-xl flex items-center justify-center gap-2 mt-4 cursor-pointer"><PlusCircle className="w-4 h-4" /><span>Publish Course Node</span></button>
                        </form>
                    </div>

                    <div className="bg-[#0f1115] border border-gray-800/60 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
                        <form onSubmit={handleAddSection} className="space-y-4 w-full">
                            <div className="flex items-center gap-3 border-b border-gray-800/60 pb-3 mb-2"><FolderPlus className="w-5 h-5 text-indigo-400" /><h2 className="text-base font-bold tracking-wide">2. Create Module Section</h2></div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Target Course Scope</label>
                                <select value={selectedCourseId} onChange={e => handleCourseChange(e.target.value)} className="w-full bg-[#14171c] border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:outline-none cursor-pointer">
                                    {courses.length === 0 ? <option disabled>-- Create a course path first --</option> : courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Section Module Name</label>
                                <input value={sectionTitle} onChange={e => setSectionTitle(e.target.value)} type="text" className="w-full bg-[#14171c] border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:outline-none" placeholder="e.g., Section 2: Advanced Design Patterns" required />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Sort Index</label>
                                <input value={sectionOrder} onChange={e => setSectionOrder(Number(e.target.value))} type="number" className="w-full bg-[#14171c] border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:outline-none" required />
                            </div>
                            <button type="submit" disabled={courses.length === 0} className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 disabled:opacity-30 text-white font-semibold text-xs py-3 rounded-xl flex items-center justify-center gap-2 mt-4 cursor-pointer"><PlusCircle className="w-4 h-4" /><span>Inject Module Node</span></button>
                        </form>
                    </div>

                    <div className="bg-[#0f1115] border border-gray-800/60 rounded-2xl p-6 shadow-xl flex flex-col justify-between gap-6">
                        <form onSubmit={handleAddLecture} className="space-y-3 w-full">
                            <div className="flex items-center gap-3 border-b border-gray-800/60 pb-3"><Film className="w-5 h-5 text-emerald-400" /><h2 className="text-base font-bold tracking-wide">3. Upload Lecture Assets</h2></div>
                            <div>
                                <select value={targetSectionId} onChange={e => setTargetSectionId(e.target.value)} className="w-full bg-[#14171c] border border-gray-800 rounded-xl p-2 text-xs text-gray-200 focus:outline-none cursor-pointer">
                                    {sectionsList.length === 0 ? <option disabled>-- No sections found --</option> : sectionsList.map((s: any) => <option key={s.id} value={s.id}>{s.title}</option>)}
                                </select>
                            </div>
                            <div>
                                <input value={lectureTitle} onChange={e => setLectureTitle(e.target.value)} type="text" className="w-full bg-[#14171c] border border-gray-800 rounded-xl p-2 text-xs text-gray-200 focus:outline-none" placeholder="e.g., 01. Singleton Deep Dive" required />
                            </div>
                            <div>
                                <input value={videoUrl} onChange={e => setVideoUrl(e.target.value)} type="text" className="w-full bg-[#14171c] border border-gray-800 rounded-xl p-2 text-xs text-gray-200 focus:outline-none" placeholder="https://www.youtube.com/watch?v=..." required />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <input value={duration} onChange={e => setDuration(Number(e.target.value))} type="number" className="w-full bg-[#14171c] border border-gray-800 rounded-xl p-2 text-xs text-gray-200" required />
                                <input value={lectureOrder} onChange={e => setLectureOrder(Number(e.target.value))} type="number" className="w-full bg-[#14171c] border border-gray-800 rounded-xl p-2 text-xs text-gray-200" required />
                            </div>
                            <button type="submit" disabled={sectionsList.length === 0} className="w-full bg-emerald-600 text-white font-semibold text-[11px] py-2 rounded-xl cursor-pointer">Link Video Asset</button>
                        </form>

                        <form onSubmit={handleAttachResource} className="space-y-3 pt-4 border-t border-gray-800/80 w-full">
                            <div className="flex items-center gap-3 pb-1"><Link2 className="w-4 h-4 text-purple-400" /><h3 className="text-xs font-black uppercase tracking-wider text-purple-400">Attach Reference Resources</h3></div>
                            <select value={resourceTargetLectureId} onChange={e => setResourceTargetLectureId(e.target.value)} className="w-full bg-[#14171c] border border-gray-800 rounded-xl p-2 text-xs text-gray-200 cursor-pointer">
                                {allLecturesAvailable.length === 0 ? <option disabled>-- No video lectures found --</option> : allLecturesAvailable.map((l: any) => <option key={l.id} value={l.id}>{l.title}</option>)}
                            </select>
                            <input value={resourceTitle} onChange={e => setResourceTitle(e.target.value)} type="text" className="w-full bg-[#14171c] border border-gray-800 rounded-xl p-2 text-xs text-gray-200" placeholder="e.g., source-code.zip" required />
                            <input value={resourceUrl} onChange={e => setResourceUrl(e.target.value)} type="text" className="w-full bg-[#14171c] border border-gray-800 rounded-xl p-2 text-xs text-gray-200" placeholder="https://github.com/..." required />
                            <button type="submit" disabled={allLecturesAvailable.length === 0} className="w-full bg-purple-600 text-white font-semibold text-[11px] py-2 rounded-xl flex items-center justify-center gap-1.5 shadow-md"><FileDown className="w-3.5 h-3.5" /><span>Inject Reference Link</span></button>
                        </form>
                    </div>
                </div>

                <section className="bg-[#0f1115] border border-gray-800/60 rounded-2xl p-6 shadow-xl w-full">
                    <div className="flex items-center gap-3 border-b border-gray-800/60 pb-4 mb-6">
                        <Users className="w-5 h-5 text-purple-400" />
                        <div>
                            <h2 className="text-base font-bold tracking-wide">Student Progress & Learning Telemetry</h2>
                            <p className="text-xs text-gray-400 mt-0.5">Track live progress percentages and total time spent per user.</p>
                        </div>
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-gray-800/40">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr className="bg-[#14171c] text-gray-400 font-bold border-b border-gray-800/60">
                                    <th className="p-4">Student</th>
                                    <th className="p-4">Enrolled Course</th>
                                    <th className="p-4">Completion Bar</th>
                                    <th className="p-4">Time Spent</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800/30">
                                {studentProgressList.map((progress, idx) => (
                                    <tr key={idx} className="hover:bg-[#14171c]/30 transition-colors">
                                        <td className="p-4">
                                            <p className="font-bold text-gray-200">{progress.studentName}</p>
                                            <span className="text-[10px] text-gray-500 font-medium">{progress.studentEmail}</span>
                                        </td>
                                        <td className="p-4 font-medium text-gray-300">{progress.courseTitle}</td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-3 min-w-[150px]">
                                                <div className="flex-1 bg-gray-800 h-1.5 rounded-full overflow-hidden">
                                                    <div className="bg-purple-500 h-full rounded-full" style={{ width: `${progress.progressPercent}%` }} />
                                                </div>
                                                <span className="font-bold text-purple-400 shrink-0">{progress.progressPercent}%</span>
                                                <span className="text-[10px] text-gray-500 whitespace-nowrap">({progress.completedCount}/{progress.totalCount} items)</span>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-1.5 font-mono text-emerald-400 font-bold bg-emerald-500/5 px-2.5 py-1 rounded-lg border border-emerald-500/10 w-fit">
                                                <Clock className="w-3.5 h-3.5" />
                                                <span>{progress.formattedTimeSpent}</span>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {studentProgressList.length === 0 && (
                                    <tr>
                                        <td colSpan={4} className="text-center py-8 text-gray-500 italic">No student tracking parameters logs found inside database layer.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="bg-[#0f1115] border border-gray-800/60 rounded-2xl p-6 shadow-xl w-full">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-gray-800/60 pb-4 mb-6 gap-4">
                        <div className="flex items-center gap-3">
                            <ListTree className="w-5 h-5 text-purple-400" />
                            <div><h2 className="text-base font-bold tracking-wide">Curriculum Registry Tree Explorer</h2></div>
                        </div>
                        <div className="flex items-center gap-3 w-full sm:w-auto">
                            <select value={selectedCourseId} onChange={e => handleCourseChange(e.target.value)} className="bg-[#14171c] border border-gray-800 rounded-xl px-4 py-2 text-xs text-gray-200 cursor-pointer">
                                {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                            </select>
                            {selectedCourseId && <button type="button" onClick={() => handleDeleteCourse(selectedCourseId)} className="p-2 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-xl shadow-md transition-all"><Trash2 className="w-3.5 h-3.5" /></button>}
                        </div>
                    </div>

                    <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                        {sectionsList.map((section) => (
                            <div key={section.id} className="bg-[#14171c]/40 border border-gray-800/40 rounded-xl overflow-hidden">
                                <div className="bg-[#14171c]/80 px-4 py-3 flex items-center justify-between border-b border-gray-800/40">
                                    <div><h4 className="text-xs font-bold text-gray-200">{section.title}</h4></div>
                                    <button type="button" onClick={() => handleDeleteSection(section.id)} className="text-gray-500 hover:text-red-400 p-1.5"><Trash2 className="w-3.5 h-3.5" /></button>
                                </div>
                                <div className="divide-y divide-gray-900/30">
                                    {section.lectures?.map((lecture: any) => (
                                        <div key={lecture.id} className="px-6 py-3 flex items-center justify-between hover:bg-[#1c1f26]/30">
                                            <div className="flex items-center gap-3 min-w-[0]">
                                                <Video className="w-3.5 h-3.5 text-gray-600 shrink-0" />
                                                <div className="min-w-0">
                                                    <p className="text-xs font-medium text-gray-300 truncate">{lecture.title}</p>
                                                    <span className="text-[10px] text-gray-600">{lecture.durationInMinutes} mins | <span className="font-mono text-gray-500">{lecture.videoUrl}</span></span>
                                                </div>
                                            </div>
                                            <button type="button" onClick={() => handleDeleteLecture(lecture.id)} className="text-gray-600 hover:text-red-400 p-1"><Trash2 className="w-3 h-3" /></button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </main>
        </div>
    );
}



