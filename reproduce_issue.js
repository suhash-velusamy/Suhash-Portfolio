// Native fetch is available in Node.js 18+

const LEETCODE_USERNAME = 'suhashvelusamy';
const GITHUB_USERNAME = 'suhash-velusamy';

async function testLeetCode() {
    console.log(`Testing LeetCode API for ${LEETCODE_USERNAME}...`);
    try {
        const response = await fetch(`https://alfa-leetcode-api.onrender.com/${LEETCODE_USERNAME}/calendar`);
        if (!response.ok) {
            console.error(`LeetCode API failed with status ${response.status}`);
            return;
        }
        const data = await response.json();
        console.log('LeetCode Data Keys:', Object.keys(data));
        if (data.submissionCalendar) {
            console.log('submissionCalendar type:', typeof data.submissionCalendar);
            console.log('submissionCalendar sample:', JSON.stringify(data.submissionCalendar).substring(0, 100));
        } else {
            console.error('submissionCalendar not found in response');
        }
    } catch (error) {
        console.error('LeetCode API Error:', error);
    }
}

async function testGitHub() {
    console.log(`\nTesting GitHub API for ${GITHUB_USERNAME}...`);
    try {
        const response = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100`);
        if (!response.ok) {
            console.error(`GitHub API failed with status ${response.status}`);
            return;
        }
        const repos = await response.json();
        const repoNames = repos.map(r => r.name);
        console.log('Fetched Repo Names:', repoNames);

        const targetRepos = [
            'tour-mate',
            'skillshare_hub',
            'niral',
            'lms',
            'xo game', // Need to check exact name
            'hand cricket' // Need to check exact name
        ];

        console.log('\nChecking for target repos:');
        targetRepos.forEach(target => {
            const found = repoNames.find(name => name.toLowerCase() === target.toLowerCase() || name.toLowerCase().replace(/-/g, ' ') === target.toLowerCase());
            if (found) {
                console.log(`✅ Found: "${target}" as "${found}"`);
            } else {
                console.log(`❌ Missing: "${target}"`);
            }
        });

    } catch (error) {
        console.error('GitHub API Error:', error);
    }
}

(async () => {
    await testLeetCode();
    await testGitHub();
})();
