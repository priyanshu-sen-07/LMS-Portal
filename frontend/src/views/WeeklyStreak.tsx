import { useEffect, useState } from 'react';
import { Flame, Info } from 'lucide-react';
import API from '../api/client';

interface StreakData {
    currentStreakWeeks: number;
    totalMinutesWatched: number;
    targetGoalMinutes: number;
    visitsThisWeek: number;
    visitTarget: number;
    dateRangeLabel: string;
}

export default function WeeklyStreak() {
    const [metrics, setMetrics] = useState<StreakData>({
        currentStreakWeeks: 0,
        totalMinutesWatched: 0,
        targetGoalMinutes: 30,
        visitsThisWeek: 0,
        visitTarget: 1,
        dateRangeLabel: "Loading..."
    });

    useEffect(() => {
        // Fetches the dynamic values computed from your database log history
        API.get('/course/streak-metrics')
            .then(res => setMetrics(res.data))
            .catch(err => console.error("Error connecting to streak framework pipeline:", err));
    }, []);

    // 1. Math calculation for Outer Ring (Orange - Course Minutes)
    const minsPercent = Math.min(100, Math.round((metrics.totalMinutesWatched / metrics.targetGoalMinutes) * 100));
    const outerRadius = 20;
    const outerCircumference = 2 * Math.PI * outerRadius;
    const outerStrokeDashoffset = outerCircumference - (minsPercent / 100) * outerCircumference;

    // 2. Math calculation for Inner Ring (Green - Weekly Visits)
    const visitsPercent = Math.min(100, Math.round((metrics.visitsThisWeek / metrics.visitTarget) * 100));
    const innerRadius = 14;
    const innerCircumference = 2 * Math.PI * innerRadius;
    const innerStrokeDashoffset = innerCircumference - (visitsPercent / 100) * innerCircumference;

    return (
        <div className="w-full bg-white border border-gray-200 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm text-gray-800 my-4 font-sans">
            
            {/* Left Header Content Segment */}
            <div className="space-y-0.5">
                <h2 className="text-lg font-extrabold tracking-tight text-gray-900">Weekly streak</h2>
                <p className="text-xs text-gray-500 font-medium">You’ve made the productivity experts proud!</p>
            </div>

            {/* Right Interactive Measurement Framework Panels */}
            <div className="flex flex-wrap items-center gap-6 w-full md:w-auto justify-between md:justify-end">
                
                {/* Active Historical Streak Tracker */}
                <div className="flex items-center gap-3">
                    <div className="text-purple-600">
                        <Flame className="w-7 h-7 fill-current" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-lg font-black text-gray-900 leading-none">{metrics.currentStreakWeeks} weeks</span>
                        <span className="text-xs font-semibold text-gray-400 mt-1">Current streak</span>
                    </div>
                </div>

                {/* Concentric Dual-Tracker Ring Panel Widget */}
                <div className="flex items-center gap-5 border-l border-gray-100 pl-6">
                    <div className="relative flex items-center justify-center w-12 h-12 shrink-0">
                        <svg className="transform -rotate-90 w-full h-full" viewBox="0 0 48 48">
                            {/* --- OUTER RING: MINUTES --- */}
                            <circle cx="24" cy="24" r={outerRadius} stroke="#f3f4f6" strokeWidth="3" fill="transparent" />
                            <circle cx="24" cy="24" r={outerRadius} stroke="#f59e0b" strokeWidth="3" fill="transparent" 
                                    strokeDasharray={outerCircumference} strokeDashoffset={outerStrokeDashoffset} strokeLinecap="round" />
                            
                            {/* --- INNER RING: VISITS --- */}
                            <circle cx="24" cy="24" r={innerRadius} stroke="#f3f4f6" strokeWidth="3" fill="transparent" />
                            <circle cx="24" cy="24" r={innerRadius} stroke="#10b981" strokeWidth="3" fill="transparent" 
                                    strokeDasharray={innerCircumference} strokeDashoffset={innerStrokeDashoffset} strokeLinecap="round" />
                        </svg>
                    </div>

                    {/* Numeric Measurement Legends */}
                    <div className="flex flex-col text-xs space-y-1">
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

                    {/* Meta-Info Helper Button Anchor */}
                    <button type="button" className="text-gray-300 hover:text-gray-500 self-start p-0.5 cursor-pointer transition-colors">
                        <Info className="w-4 h-4" />
                    </button>
                </div>

            </div>
        </div>
    );
}