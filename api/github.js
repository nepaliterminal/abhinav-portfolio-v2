const GITHUB_USERNAME = "nepaliterminal";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");

  try {
    const headers = {
      Accept: "application/vnd.github+json",
      "User-Agent": "abhinav-portfolio-v2",
    };

    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, { headers }),
      fetch(
        `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=pushed&per_page=10&type=owner`,
        { headers }
      ),
    ]);

    if (!userRes.ok || !reposRes.ok) {
      return res.status(502).json({ error: "Unable to load GitHub data" });
    }

    const user = await userRes.json();
    const repos = await reposRes.json();

    const latestRepos = (Array.isArray(repos) ? repos : [])
      .filter((repo) => !repo.fork && repo.name.toLowerCase() !== "krynolux-shop")
      .slice(0, 4)
      .map((repo) => ({
        name: repo.name,
        description: repo.description || "No description yet.",
        language: repo.language || "",
        url: repo.html_url,
        pushedAt: repo.pushed_at,
        stars: repo.stargazers_count || 0,
      }));

    return res.status(200).json({
      username: user.login,
      publicRepos: user.public_repos ?? 0,
      followers: user.followers ?? 0,
      profileUrl: user.html_url,
      latestRepos,
    });
  } catch (error) {
    console.error("GitHub API error:", error);
    return res.status(502).json({ error: "Unable to load GitHub data" });
  }
}
