import { useState } from "react";
import axios from "axios";
import "./App.css";

export default function App() {
  const [username, setUsername] = useState("");
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchUser = async () => {
    const u = username.trim();
    if (!u) {
      setError("Please enter a GitHub username.");
      setUser(null);
      return;
    }
    setLoading(true);
    setError("");
    setUser(null);
    try {
      const { data } = await axios.get(`https://api.github.com/users/${u}`, {
        headers: { Accept: "application/vnd.github+json" },
        timeout: 8000,
      });
      setUser(data);
    } catch (e) {
      if (e.response?.status === 404) setError("User not found.");
      else setError("Failed to fetch user. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter") fetchUser();
  };

  return (
    <div className="page">
      <div className="card">
        <h1 className="title">GitHub User Finder</h1>
        <p className="sub">Search a GitHub username to see profile details.</p>

        <div className="search">
          <input
            className="input"
            placeholder="e.g. torvalds, gaearon, octocat"
            name="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onKeyDown={onKeyDown}
            autoComplete="off"
          />
          <button className="btn primary" onClick={fetchUser} disabled={loading}>
            {loading ? "Searching…" : "Search"}
          </button>
        </div>

        {error && <div className="banner error">{error}</div>}
        {!error && !loading && !user && (
          <div className="empty">No user yet. Try searching for “octocat”.</div>
        )}

        {user && (
          <div className="profile">
            <img className="avatar" src={user.avatar_url} alt={`${user.login} avatar`} />
            <div className="info">
              <h2 className="name">
                {user.name || user.login}
                <span className="login">@{user.login}</span>
              </h2>
              {user.bio && <p className="bio">{user.bio}</p>}

              <div className="stats">
                <div><strong>{user.public_repos}</strong><span>Repos</span></div>
                <div><strong>{user.followers}</strong><span>Followers</span></div>
                <div><strong>{user.following}</strong><span>Following</span></div>
              </div>

              <div className="meta">
                {user.location && <div>📍 {user.location}</div>}
                {user.company && <div>🏢 {user.company}</div>}
                {user.blog && (
                  <div>
                    🔗{" "}
                    <a href={user.blog.startsWith("http") ? user.blog : `https://${user.blog}`}
                       target="_blank" rel="noreferrer">
                      {user.blog}
                    </a>
                  </div>
                )}
                <div>
                  🐙 <a href={user.html_url} target="_blank" rel="noreferrer">View on GitHub</a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}