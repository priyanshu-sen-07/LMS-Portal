using React, { useEffect, useState } from 'react';
import { Flame, CheckCircle, Info } from 'lucide-react';
import API from '../api/client';

interface StreakData {
    currentStreakWeeks: number;
    totalMinutesWatched: number;
    targetGoalMinutes: number;
    visitsThisWeek: number;
    visitTarget: number;
    dateRangeLabel: string;
}

export default function ConsistencyStreakEngine({ variant = 'dark' }: { variant: 'dark' | 'udemy' }) {
    const [metrics, setMetrics] = useState<StreakData>({
        currentStreakWeeks: 3,
        totalMinutesWatched: 141,
        targetGoalMinutes: 30,
        visitsThisWeek: 3,
        visitTarget: 1,
        dateRangeLabel: "Jun 21 - 27"
    });

    useEffect(() => {
        API.get('/course/streak-metrics')
            .then(res => setMetrics(res.data))
            .catch(err => console.error("Error updating productivity matrix row nodes:", err));
    }, []);

    // Variant A: Dark Consistency Engine (Matches Screenshot 1)
    if (variant === 'dark') {
        return (
            <div className="w-full bg-[#0f1115] border border-gray-800/80 rounded-xl p-5 flex items-center justify-between shadow-xl mb-6">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-amber-500/10 text-amber-500 rounded-xl border border-amber-500/20">
                        <Flame className="w-5 h-5 fill-current" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Consistency Engine</span>
                        <span className="text-sm font-bold text-gray-100">Your Active Learning Streak: {metrics.currentStreakWeeks} Weeks</span>
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-xl font-black text-emerald-400 tracking-tight">{metrics.targetGoalMinutes} min</div>
                    <div className="text-[10px] font-medium text-gray-500 tracking-wide mt-0.5">Target Learning Time Reached Today</div>
                </div>
            </div>
        );
    }

    // Variant B: Udemy Productivity Card (Matches Screenshot 2)
    const percentage = Math.min(100, Math.round((metrics.totalMinutesWatched / metrics.targetGoalMinutes) * 100));
    const radius = 22;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
        <div className="w-full bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-8 text-gray-800">
            <div className="space-y-1">
                <h2 className="text-lg font-black tracking-tight text-gray-900">Weekly streak</h2>
                <p className="text-xs text-gray-500 font-medium">You’ve made the productivity experts proud!</p>
            </div>

            <div className="flex items-center gap-8 w-full sm:w-auto justify-between sm:justify-end">
                <div className="flex items-center gap-3">
                    <div className="text-purple-600 animate-pulse"><Flame className="w-8 h-8 fill-current" /></div>
                    <div className="flex flex-col">
                        <span className="text-lg font-black text-gray-900 leading-none">{metrics.currentStreakWeeks} weeks</span>
                        <span className="text-xs font-semibold text-gray-400">Current streak</span>
                    </div>
                </div>

                <div className="flex items-center gap-4 border-l border-gray-100 pl-8">
                    <div className="relative flex items-center justify-center w-14 h-14">
                        <svg className="transform -rotate-90 w-full h-full">
                            <circle cx="28" cy="28" r={radius} stroke="#f3f4f6" strokeWidth="4" fill="transparent" />
                            <circle cx="28" cy="28" r={radius} stroke="#10b981" strokeWidth="4" fill="transparent" strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} strokeLinecap="round" />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-emerald-600">
                            {percentage}%
                        </div>
                    </div>

                    <div className="flex flex-col text-xs space-y-0.5">
                        <div className="flex items-center gap-1.5 text-gray-600 font-medium">
                            <span className="w-2 h-2 rounded-full bg-amber-500" />
                            <span className="font-bold text-gray-900">{metrics.totalMinutesWatched}</span>/{metrics.targetGoalMinutes} course min
                        </div>
                        <div className="flex items-center gap-1.5 text-gray-600 font-medium">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            <span className="font-bold text-gray-900">{metrics.visitsThisWeek}</span>/{metrics.visitTarget} visit
                        </div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider pt-0.5">{metrics.dateRangeLabel}</span>
                    </div>

                    <button className="text-gray-400 hover:text-gray-600 self-start p-1 cursor-pointer"><Info className="w-4 h-4" /></button>
                </div>
            </div>
        </div>
    );
}