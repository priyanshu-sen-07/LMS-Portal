// import { useEffect, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { PlayCircle, Star } from 'lucide-react';
// import * as signalR from '@microsoft/signalr';
// import API from '../api/client';
// import WeeklyStreak from './WeeklyStreak';

// interface Course { 
//     id: string; 
//     title: string; 
//     category: string; 
//     description: string; 
//     imageUrl?: string; 
//     averageRating: number; 
//     totalReviewsCount: number; 
// }

// interface CourseProgressReport {
//     courseTitle: string;
//     progressPercent: number;
// }

// export default function Dashboard() {
//     const navigate = useNavigate();
//     const [courses, setCourses] = useState<Course[]>([]);
//     const [studentMetrics, setStudentMetrics] = useState<CourseProgressReport[]>([]);
    
//     // Fail-safe tracking identifier configuration
//     const activeStudentEmail = "priyanshusen96645@gmail.com"; 

//     const loadLiveProgressData = () => {
//         API.get(`/course/my-progress?email=${activeStudentEmail}`)
//             .then(res => setStudentMetrics(res.data))
//             .catch(err => console.error("Error connecting to database progress layout nodes:", err));
//     };

//     useEffect(() => {
//         API.get('/course')
//             .then(res => setCourses(res.data))
//             .catch(err => console.error("Error reading course structures:", err));

//         loadLiveProgressData();

//         // Establish real-time WebSockets link
//         const connection = new signalR.HubConnectionBuilder()
//             .withUrl("http://localhost:5134/progressHub")
//             .withAutomaticReconnect()
//             .build();

//         connection.start()
//             .then(() => {
//                 connection.on("ReceiveProgressUpdate", () => {
//                     loadLiveProgressData();
//                 });
//             })
//             .catch(err => console.error("SignalR WebSocket connection dropped:", err));

//         return () => {
//             connection.stop();
//         };
//     }, []);

//     return (
//         <div className="min-h-screen bg-[#0b0c0e] text-gray-100 font-sans pb-12">
//             <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-8">
//                 <WeeklyStreak />
//             </div>

//             <div className="max-w-7xl mx-auto px-4 sm:px-8 mt-8">
//                 <h3 className="text-lg font-black text-gray-200 tracking-wide mb-6">Available Curriculums</h3>
                
//                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
//                     {courses.map((course) => {
//                         const liveRecord = studentMetrics.find(
//                             m => m.courseTitle.trim().toLowerCase() === course.title.trim().toLowerCase()
//                         );
//                         const livePercent = liveRecord ? liveRecord.progressPercent : 0;

//                         return (
//                             <div key={course.id} className="bg-[#0f1115] border border-gray-800/60 rounded-2xl overflow-hidden shadow-2xl flex flex-col group hover:border-purple-500/40 transition-all duration-300">
//                                 <div className="w-full aspect-video bg-gray-900 relative overflow-hidden">
//                                     <img src={course.imageUrl || 'https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=600'} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
//                                     <span className="absolute top-4 left-4 bg-purple-600/90 text-white font-bold text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-md shadow-md">{course.category}</span>
//                                 </div>

//                                 <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
//                                     <div>
//                                         <h4 className="text-base font-bold text-gray-200 group-hover:text-purple-400 transition-colors line-clamp-1">{course.title}</h4>
//                                         <p className="text-xs text-gray-400 mt-2 line-clamp-2 leading-relaxed">{course.description}</p>
//                                     </div>
                                    
//                                     <div className="space-y-1.5">
//                                         <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
//                                             <div className="bg-purple-500 h-full transition-all duration-500" style={{ width: `${livePercent}%` }} />
//                                         </div>
//                                         <p className="text-[11px] font-bold text-purple-400">{livePercent}% complete</p>
//                                     </div>

//                                     <div className="flex items-center justify-between border-t border-gray-800/60 pt-4">
//                                         <div className="flex items-center gap-1.5">
//                                             <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
//                                             <span className="text-xs font-bold text-gray-200">{course.averageRating || 5.0}</span>
//                                             <span className="text-[11px] text-gray-500 font-medium">({course.totalReviewsCount || 1} ratings)</span>
//                                         </div>
//                                         <button onClick={() => navigate(`/course/${course.id}`)} className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md transition-all">
//                                             <PlayCircle className="w-3.5 h-3.5" />
//                                             <span>Launch Workspace</span>
//                                         </button>
//                                     </div>
//                                 </div>
//                             </div>
//                         );
//                     })}
//                 </div>
//             </div>
//         </div>
//     );
// }




import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlayCircle, Star, LogOut } from 'lucide-react';
import * as signalR from '@microsoft/signalr';
import API from '../api/client';
import WeeklyStreak from './WeeklyStreak';

interface Course { 
    id: string; 
    title: string; 
    category: string; 
    description: string; 
    imageUrl?: string; 
    averageRating: number; 
    totalReviewsCount: number; 
}

interface CourseProgressReport {
    courseTitle: string;
    progressPercent: number;
}

export default function Dashboard() {
    const navigate = useNavigate();
    const [courses, setCourses] = useState<Course[]>([]);
    const [studentMetrics, setStudentMetrics] = useState<CourseProgressReport[]>([]);
    
    // Fail-safe tracking identifier configuration
    const activeStudentEmail = "priyanshusen96645@gmail.com"; 

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    const loadLiveProgressData = () => {
        API.get(`/course/my-progress?email=${activeStudentEmail}`)
            .then(res => setStudentMetrics(res.data))
            .catch(err => console.error("Error connecting to database progress layout nodes:", err));
    };

    useEffect(() => {
        API.get('/course')
            .then(res => setCourses(res.data))
            .catch(err => console.error("Error reading course structures:", err));

        loadLiveProgressData();

        // Establish real-time WebSockets link
        const connection = new signalR.HubConnectionBuilder()
            .withUrl("http://localhost:5134/progressHub")
            .withAutomaticReconnect()
            .build();

        connection.start()
            .then(() => {
                connection.on("ReceiveProgressUpdate", () => {
                    loadLiveProgressData();
                });
            })
            .catch(err => console.error("SignalR WebSocket connection dropped:", err));

        return () => {
            connection.stop();
        };
    }, []);

    return (
        <div className="min-h-screen bg-[#0b0c0e] text-gray-100 font-sans pb-12">
            {/* Navigation Header */}
            <header className="h-16 bg-[#0f1115] border-b border-gray-800/60 flex items-center justify-between px-4 sm:px-8 sticky top-0 z-50">
                <div className="flex items-center gap-2">
                    <span className="text-sm font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400 uppercase">Udemy LMS Workspace</span>
                </div>
                <button 
                    onClick={handleLogout} 
                    className="flex items-center gap-2 px-3 py-1.5 bg-red-500/10 hover:bg-red-500 hover:text-white text-red-400 text-xs font-bold rounded-xl transition-all border border-red-500/20 cursor-pointer shadow-md"
                >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                </button>
            </header>

            <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-8">
                <WeeklyStreak />
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-8 mt-8">
                <h3 className="text-lg font-black text-gray-200 tracking-wide mb-6">Available Curriculums</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {courses.map((course) => {
                        const liveRecord = studentMetrics.find(
                            m => m.courseTitle.trim().toLowerCase() === course.title.trim().toLowerCase()
                        );
                        const livePercent = liveRecord ? liveRecord.progressPercent : 0;

                        return (
                            <div key={course.id} className="bg-[#0f1115] border border-gray-800/60 rounded-2xl overflow-hidden shadow-2xl flex flex-col group hover:border-purple-500/40 transition-all duration-300">
                                <div className="w-full aspect-video bg-gray-900 relative overflow-hidden">
                                    <img src={course.imageUrl || 'https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=600'} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                    <span className="absolute top-4 left-4 bg-purple-600/90 text-white font-bold text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-md shadow-md">{course.category}</span>
                                </div>

                                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                                    <div>
                                        <h4 className="text-base font-bold text-gray-200 group-hover:text-purple-400 transition-colors line-clamp-1">{course.title}</h4>
                                        <p className="text-xs text-gray-400 mt-2 line-clamp-2 leading-relaxed">{course.description}</p>
                                    </div>
                                    
                                    <div className="space-y-1.5">
                                        <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
                                            <div className="bg-purple-500 h-full transition-all duration-500" style={{ width: `${livePercent}%` }} />
                                        </div>
                                        <p className="text-[11px] font-bold text-purple-400">{livePercent}% complete</p>
                                    </div>

                                    <div className="flex items-center justify-between border-t border-gray-800/60 pt-4">
                                        <div className="flex items-center gap-1.5">
                                            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                                            <span className="text-xs font-bold text-gray-200">{course.averageRating || 5.0}</span>
                                            <span className="text-[11px] text-gray-500 font-medium">({course.totalReviewsCount || 1} ratings)</span>
                                        </div>
                                        <button onClick={() => navigate(`/course/${course.id}`)} className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md transition-all">
                                            <PlayCircle className="w-3.5 h-3.5" />
                                            <span>Launch Workspace</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}