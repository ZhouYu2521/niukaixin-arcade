const voteLinks = [...document.querySelectorAll('.like-link')];
const voteEndpoint = 'https://api.github.com/repos/ZhouYu2521/niukaixin-arcade/issues?state=all&labels=game-likes&per_page=100';
let readingVotes = false;
let lastRead = 0;
let returningFromVote = false;

async function refreshVotes() {
  if (document.hidden || readingVotes) return;
  if (!returningFromVote && Date.now() - lastRead < 30000) return;
  readingVotes = true;
  returningFromVote = false;
  lastRead = Date.now();
  try {
    const response = await fetch(voteEndpoint, { cache: 'no-cache', signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error('读取点赞次数失败');
    const issues = await response.json();
    for (const link of voteLinks) {
      const issue = issues.find(item => item.html_url === link.href);
      const count = issue?.reactions?.['+1'];
      if (Number.isSafeInteger(count)) link.querySelector('output').textContent = String(count);
    }
  } catch {
    // Keep the last confirmed count. The voting page also displays the live total.
  } finally {
    readingVotes = false;
  }
}

for (const link of voteLinks) {
  link.addEventListener('click', () => { returningFromVote = true; });
}
window.addEventListener('focus', refreshVotes);
window.addEventListener('pageshow', refreshVotes);
document.addEventListener('visibilitychange', refreshVotes);
refreshVotes();
