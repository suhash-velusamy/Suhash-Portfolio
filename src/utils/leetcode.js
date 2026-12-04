/**
 * Fetch LeetCode profile stats with multi-endpoint fallback.
 * Uses fast Vercel mirror first, then Render mirror.
 */
export async function fetchLeetCodeProfile(username) {
    const endpoints = [
        `https://leetcode-api-faisalshohag.vercel.app/${username}`,
        `https://alfa-leetcode-api.onrender.com/userProfile/${username}`
    ];

    for (const url of endpoints) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 12000);
        try {
            const res = await fetch(url, { signal: controller.signal });
            clearTimeout(timeoutId);
            if (!res.ok) continue;

            const data = await res.json();
            if (data && typeof data.totalSolved === 'number') {
                const submissionCalendar =
                    typeof data.submissionCalendar === 'string'
                        ? JSON.parse(data.submissionCalendar)
                        : data.submissionCalendar || null;

                return {
                    totalSolved: data.totalSolved,
                    easySolved: data.easySolved ?? 0,
                    mediumSolved: data.mediumSolved ?? 0,
                    hardSolved: data.hardSolved ?? 0,
                    ranking: data.ranking ?? 'N/A',
                    submissionCalendar
                };
            }
        } catch {
            clearTimeout(timeoutId);
            // Try next fallback endpoint
        }
    }

    return null;
}
