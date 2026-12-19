import { Analytics } from '@vercel/analytics/react';
import { useState } from "react";
import "./App.css";
import StoryView from "./StoryView";
import AdvancedAnalytics from "./AnalyticsTemp";

function StatCard({ title, value, subtitle }) {
  return (
    <div className="stat-card">
      <p className="stat-title">{title}</p>
      <h2>{value ?? "N/A"}</h2>
      {subtitle && <p className="stat-subtitle">{subtitle}</p>}
    </div>
  );
}

function App() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [showStories, setShowStories] = useState(false);

  async function handleUpload() {
    if (!file) {
      setError("Please select a WhatsApp chat .txt file first.");
      return;
    }

    setLoading(true);
    setError("");
    setData(null);
    setShowStories(false);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

const response = await fetch(`${API_BASE_URL}/analyze`, {
  method: "POST",
  body: formData,
});

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || "Analysis failed.");
      }

      if (!result.success || !result.insights) {
        throw new Error("Invalid response received from backend.");
      }

      setData(result.insights);

    } catch (err) {
      console.error("Upload error:", err);

      setError(
        err.message ||
        "Unable to connect to the backend. Make sure FastAPI is running."
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">

      {/* NAVBAR */}
      <nav className="navbar">
        <div className="logo">
          <span className="logo-icon">✦</span>
          WhatsApp Wrapped
        </div>

        <span className="edition">2026 EDITION</span>
      </nav>

      {/* HERO SECTION */}
      <section className="hero">

        <div className="hero-content">
          <p className="hero-tag">
            YOUR YEAR IN CONVERSATIONS
          </p>

          <h1>
            Your WhatsApp.
            <br />
            <span>Your Story.</span>
          </h1>

          <p className="hero-description">
            Thousands of messages. Countless memories.
            Discover the people, moments and chaos
            behind your group chat.
          </p>
        </div>

        {/* UPLOAD SECTION */}
        <div className="upload-card">

          <div className="upload-icon">✉</div>

          <h2>Uncover your group's story</h2>

          <p>
            Export your WhatsApp group chat as a .txt file
            and upload it to discover your Wrapped.
          </p>

          <label className="file-input-label">
            <input
              type="file"
              accept=".txt"
              onChange={(e) => {
                setFile(e.target.files[0] || null);
                setError("");
              }}
            />

            <span>Choose WhatsApp chat file</span>
          </label>

          {file && (
            <p className="file-name">
              ✓ {file.name}
            </p>
          )}

          <button
            className="upload-button"
            onClick={handleUpload}
            disabled={loading}
          >
            {loading
              ? "Analyzing your conversations..."
              : "Generate My Wrapped →"}
          </button>

          {error && (
            <p className="error-message">{error}</p>
          )}

          <p className="privacy-note">
            Your chat is analyzed to generate your statistics.
          </p>

        </div>
      </section>

      {/* MAIN STORY EXPERIENCE - MOVED TO THE TOP */}
      {data && (
        <div className="story-launch">

          <p className="hero-tag">YOUR STORY IS READY</p>

          <h2>Ready to experience your story?</h2>

          <p>
            Explore your group's year through an animated
            WhatsApp Wrapped experience.
          </p>

          <button
            className="upload-button"
            onClick={() => setShowStories(true)}
          >
            Experience Your Wrapped →
          </button>

        </div>
      )}

      {/* ANALYTICS DASHBOARD */}
      {data && (
        <section className="results">

          {/* DASHBOARD INTRO */}
          <div className="results-heading">
            <p className="hero-tag">THE RESULTS ARE IN</p>

            <h1>Your Group at a Glance</h1>

            <p>
              Here's what happened inside your conversations.
            </p>
          </div>

          {/* STATISTICS */}
          <div className="stats-grid">

            <StatCard
              title="Total Messages"
              value={data.group_overview?.total_messages?.toLocaleString()}
              subtitle="Messages exchanged"
            />

            <StatCard
              title="Participants"
              value={data.group_overview?.total_participants}
              subtitle="People in the group"
            />

            <StatCard
              title="Main Character"
              value={data.most_active?.name}
              subtitle={`${data.most_active?.percentage ?? 0}% of all messages`}
            />

            <StatCard
              title="Night Owl"
              value={data.night_owl?.name || "Nobody"}
              subtitle={`${data.night_owl?.night_messages ?? 0} late-night messages`}
            />

            <StatCard
              title="Emoji Champion"
              value={data.emoji_champion?.name}
              subtitle={`${data.emoji_champion?.emoji_count ?? 0} emojis used`}
            />

            <StatCard
              title="Most Verbose"
              value={data.most_verbose?.name}
              subtitle={`Average ${data.most_verbose?.average_characters ?? 0} characters per message`}
            />

            <StatCard
              title="One-Word Specialist"
              value={data.one_word_specialist?.name || "Nobody"}
              subtitle={`${data.one_word_specialist?.one_word_messages ?? 0} one-word messages`}
            />

            <StatCard
              title="Peak Hour"
              value={
                data.peak_hour?.hour !== undefined
                  ? `${data.peak_hour.hour}:00`
                  : "N/A"
              }
              subtitle={`${data.peak_hour?.messages ?? 0} messages`}
            />

          </div>

          {/* TOP EMOJIS */}
          <div className="emoji-section">

            <h2>Group Language</h2>

            <p className="section-description">
              The emojis that defined your conversations.
            </p>

            <div className="emoji-grid">
              {data.top_emojis?.map((item, index) => (
                <div className="emoji-card" key={index}>
                  <span>{item.emoji}</span>
                  <p>{item.count.toLocaleString()} uses</p>
                </div>
              ))}
            </div>

          </div>

          {/* PERSONALIZED GROUP AWARDS */}
          <div className="awards-section">

            <div className="results-heading">
              <p className="hero-tag">THE GROUP LEGENDS</p>

              <h1>🏆 Group Awards</h1>

              <p>
                Every group has its own characters. Meet yours.
              </p>
            </div>

            <div className="awards-grid">

              {data.awards?.map((award, index) => (
                <div className="award-card" key={index}>

                  <div className="award-icon">🏆</div>

                  <h3>{award.title}</h3>

                  <h2>{award.winner}</h2>

                  <p>{award.description}</p>

                  <div className="award-value">
                    {typeof award.value === "number"
                      ? award.value.toLocaleString()
                      : award.value}
                  </div>

                </div>
              ))}

            </div>
          </div>

          {/* ADVANCED ANALYTICS */}
          <AdvancedAnalytics data={data} />

          {/* DATE RANGE */}
          <div className="date-section">

            <p className="hero-tag">THE TIMELINE</p>

            <h2>Your Conversations Timeline</h2>

            <p>
              {data.group_overview?.date_range?.start || "N/A"}
              {" — "}
              {data.group_overview?.date_range?.end || "N/A"}
            </p>

          </div>

        </section>
      )}

      {/* STORY EXPERIENCE */}
      {data && showStories && (
        <StoryView
          data={data}
          onClose={() => setShowStories(false)}
        />
      )}

      {/* FOOTER */}
      <footer className="footer">
        <p>Made with ❤️ for the conversations that matter.</p>
        <p>WhatsApp Wrapped © 2026</p>
      </footer>
     <Analytics />
    </div>
  );
  
}

export default App;
