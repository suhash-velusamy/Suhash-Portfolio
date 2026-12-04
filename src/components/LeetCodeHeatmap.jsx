import { useState, useEffect } from 'react';
import { fetchLeetCodeProfile } from '../utils/leetcode';

const LeetCodeHeatmap = ({ username, submissionCalendar = null }) => {
    const [calendar, setCalendar] = useState(submissionCalendar);
    const [loading, setLoading] = useState(!submissionCalendar);
    const [error, setError] = useState(false);

    useEffect(() => {
        if (submissionCalendar) {
            setCalendar(submissionCalendar);
            setLoading(false);
            setError(false);
            return;
        }

        let cancelled = false;
        const fetchData = async () => {
            const profile = await fetchLeetCodeProfile(username);
            if (cancelled) return;

            if (profile && profile.submissionCalendar) {
                setCalendar(profile.submissionCalendar);
                setLoading(false);
            } else {
                setError(true);
                setLoading(false);
            }
        };

        fetchData();
        return () => {
            cancelled = true;
        };
    }, [username, submissionCalendar]);

    if (loading) {
        return <div className="h-32 bg-gray-50 flex items-center justify-center text-xs opacity-50">Loading Heatmap...</div>;
    }

    if (error || !calendar) {
        return (
            <div className="h-32 bg-gray-50 flex items-center justify-center text-xs opacity-60">
                Heatmap temporarily unavailable — click View Profile to open LeetCode.
            </div>
        );
    }

    // Build last 52 weeks in UTC so keys match LeetCode's UTC midnight timestamps
    const now = new Date();
    const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const oneYearAgo = new Date(Date.UTC(now.getUTCFullYear() - 1, now.getUTCMonth(), now.getUTCDate()));

    // Align to the previous Sunday (UTC)
    const dayOfWeek = oneYearAgo.getUTCDay();
    const currentDate = new Date(oneYearAgo);
    currentDate.setUTCDate(currentDate.getUTCDate() - dayOfWeek);

    const dates = [];
    while (currentDate <= today) {
        dates.push(new Date(currentDate));
        currentDate.setUTCDate(currentDate.getUTCDate() + 1);
    }

    const weeks = [];
    let currentWeek = [];

    // Create a map of "YYYY-MM-DD" -> count
    const countMap = {};
    if (calendar) {
        Object.keys(calendar).forEach(ts => {
            const date = new Date(parseInt(ts, 10) * 1000);
            const dateKey = date.toISOString().split('T')[0];
            countMap[dateKey] = (countMap[dateKey] || 0) + calendar[ts];
        });
    }

    // Now build grid
    dates.forEach(date => {
        const dateKey = date.toISOString().split('T')[0];
        const count = countMap[dateKey] || 0;

        // Intensity levels (similar to GitHub)
        let level = 0;
        if (count > 0) level = 1;
        if (count > 2) level = 2;
        if (count > 5) level = 3;
        if (count > 10) level = 4;

        currentWeek.push({ date, count, level });

        if (currentWeek.length === 7) {
            weeks.push(currentWeek);
            currentWeek = [];
        }
    });

    // Handle last partial week if any (though we aligned to weeks start)
    if (currentWeek.length > 0) {
        weeks.push(currentWeek);
    }

    // Generate Month Labels
    const monthLabels = [];
    weeks.forEach((week, index) => {
        const firstDay = week[0].date;
        // If it's the first week or the month changed from the previous week's first day
        if (index === 0 || week[0].date.getUTCMonth() !== weeks[index - 1][0].date.getUTCMonth()) {
            monthLabels.push({
                month: firstDay.toLocaleString('default', { month: 'short', timeZone: 'UTC' }),
                index: index // Column index
            });
        }
    });

    return (
        <div className="w-full overflow-x-auto">
            <div className="min-w-[700px]"> {/* Ensure generic scroll if too small */}
                {/* Months */}
                <div className="flex mb-2 text-xs opacity-60 relative h-4">
                    {monthLabels.map((label, idx) => (
                        // Using style left might be tricky with flex. 
                        // Better to just space them out or use absolute relative to container
                        // Simplest for Grid: render them in a separate row aligned with columns?
                        // Let's use absolute positioning based on column width (approx)
                        <div
                            key={idx}
                            style={{
                                position: 'absolute',
                                left: `${label.index * 13}px` // 10px box + 3px gap approx
                            }}
                        >
                            {label.month}
                        </div>
                    ))}
                </div>

                {/* Heatmap Grid */}
                <div className="flex gap-[3px]">
                    {weeks.map((week, wIdx) => (
                        <div key={wIdx} className="flex flex-col gap-[3px]">
                            {week.map((day, dIdx) => {
                                // Determines color
                                const colors = [
                                    'bg-gray-100', // level 0
                                    'bg-green-200',
                                    'bg-green-400',
                                    'bg-green-600',
                                    'bg-green-800'
                                ];

                                return (
                                    <div
                                        key={dIdx}
                                        title={`${day.count} submissions on ${day.date.toDateString()}`}
                                        className={`w-[10px] h-[10px] rounded-[2px] ${colors[day.level]}`}
                                    />
                                );
                            })}
                        </div>
                    ))}
                </div>

                {/* Legend (Optional, but nice) */}
                <div className="flex items-center gap-1 mt-2 text-[10px] text-gray-400">
                    <span>Less</span>
                    <div className="w-[10px] h-[10px] bg-gray-100 rounded-[2px]" />
                    <div className="w-[10px] h-[10px] bg-green-200 rounded-[2px]" />
                    <div className="w-[10px] h-[10px] bg-green-400 rounded-[2px]" />
                    <div className="w-[10px] h-[10px] bg-green-600 rounded-[2px]" />
                    <div className="w-[10px] h-[10px] bg-green-800 rounded-[2px]" />
                    <span>More</span>
                </div>
            </div>
        </div>
    );
};

export default LeetCodeHeatmap;
