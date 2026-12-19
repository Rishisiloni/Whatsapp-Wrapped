
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "./StoryView.css";

const number = (value) =>
  Number(value || 0).toLocaleString();

// Text animation sequence
const textContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.18,
      staggerChildren: 0.13,
    },
  },
};

const textItemVariants = {
  hidden: {
    opacity: 0,
    y: 35,
    scale: 0.88,
    filter: "blur(6px)",
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: {
      duration: 0.65,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

export default function StoryView({ data, onClose }) {
  const [current, setCurrent] = useState(0);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  const overview = data?.group_overview || {};
  const dateRange = overview.date_range || {};

  const awards = data?.awards || [];
  const topEmojis = data?.top_emojis || [];
  const monthlyActivity = data?.monthly_activity || [];

  const mostActiveMonth = monthlyActivity.reduce(
    (best, item) =>
      !best || item.messages > best.messages ? item : best,
    null
  );

  const peakActivity = (data?.activity_heatmap || []).reduce(
    (best, item) =>
      !best || item.messages > best.messages ? item : best,
    null
  );

  const stories = [
    {
      eyebrow: "THE BEGINNING",
      title: "Your conversations.",
      highlight: "Your story.",
      subtitle:
        "Every message, every joke and every random conversation contributed to this story.",
      background: "linear-gradient(135deg, #4c1d95, #db2777)",
      icon: "✦",
    },
    {
      eyebrow: "THE BIG NUMBER",
      title: number(overview.total_messages),
      highlight: "Messages sent.",
      subtitle:
        "That's a whole lot of typing. Your group definitely had things to say.",
      background: "linear-gradient(135deg, #7c3aed, #2563eb)",
      icon: "💬",
    },
    {
      eyebrow: "THE PEOPLE",
      title: number(overview.total_participants),
      highlight: "People. One group.",
      subtitle:
        "Different personalities, different opinions, one never-ending conversation.",
      background: "linear-gradient(135deg, #db2777, #ea580c)",
      icon: "👥",
    },
    {
      eyebrow: "THE MAIN CHARACTER",
      title: data?.most_active?.name || "Nobody",
      highlight: "Owned the chat.",
      subtitle: `${data?.most_active?.percentage ?? 0}% of all messages came from this participant.`,
      background: "linear-gradient(135deg, #ea580c, #be123c)",
      icon: "👑",
    },
    {
      eyebrow: "AFTER DARK",
      title: data?.night_owl?.name || "Nobody",
      highlight: "The Night Owl.",
      subtitle: `${number(data?.night_owl?.night_messages)} messages sent between 10 PM and 6 AM.`,
      background: "linear-gradient(135deg, #172554, #6d28d9)",
      icon: "🌙",
    },
    {
      eyebrow: "EMOJI ENERGY",
      title: data?.emoji_champion?.name || "Nobody",
      highlight: "Emoji Champion.",
      subtitle: `${number(data?.emoji_champion?.emoji_count)} emojis used. Words weren't always necessary.`,
      background: "linear-gradient(135deg, #ca8a04, #db2777)",
      icon: "😂",
    },
    {
      eyebrow: "YOUR GROUP'S LANGUAGE",
      title: topEmojis.slice(0, 5).map((item) => item.emoji).join(" ") || "💬",
      highlight: "Say it with emojis.",
      subtitle: "These little symbols became part of your group's identity.",
      background: "linear-gradient(135deg, #0f766e, #2563eb)",
      icon: "✨",
    },
    {
      eyebrow: "THE PERFECT TIMING",
      title:
        data?.peak_hour?.hour !== undefined
          ? `${data.peak_hour.hour}:00`
          : "N/A",
      highlight: "Peak Hour.",
      subtitle: `${number(data?.peak_hour?.messages)} messages were sent during this hour.`,
      background: "linear-gradient(135deg, #4338ca, #9333ea)",
      icon: "⏰",
    },
    {
      eyebrow: "THE MONTHLY CHAMPION",
      title: mostActiveMonth?.month || "N/A",
      highlight: "Your busiest month.",
      subtitle: mostActiveMonth
        ? `${number(mostActiveMonth.messages)} messages made this the most active month.`
        : "Your group's activity timeline.",
      background: "linear-gradient(135deg, #0f766e, #4f46e5)",
      icon: "📈",
    },
    {
      eyebrow: "THE GROUP'S ROUTINE",
      title: peakActivity
        ? `${peakActivity.weekday}`
        : "Every day",
      highlight: peakActivity
        ? `At ${peakActivity.hour}:00.`
        : "Keep talking.",
      subtitle: peakActivity
        ? `${number(peakActivity.messages)} messages were recorded during this weekday and hour combination.`
        : "Your group kept the conversation going.",
      background: "linear-gradient(135deg, #be185d, #7c3aed)",
      icon: "🔥",
    },
    {
      eyebrow: "THE GROUP LEGENDS",
      title: awards[0]?.winner || "Your group",
      highlight: awards[0]?.title || "The memories.",
      subtitle: awards[0]?.description || "Every group has its own characters.",
      background: "linear-gradient(135deg, #7e22ce, #c026d3)",
      icon: "🏆",
    },
    {
      eyebrow: "THE TIMELINE",
      title: dateRange.start || "The beginning",
      highlight: "To " + (dateRange.end || "the present"),
      subtitle: "A timeline filled with messages, memories and moments.",
      background: "linear-gradient(135deg, #1d4ed8, #9333ea)",
      icon: "📅",
    },
    {
      eyebrow: "UNTIL NEXT TIME",
      title: "That's a wrap!",
      highlight: "Your group. Your story.",
      subtitle:
        "The messages may stop here, but the memories stay. See you in the next Wrapped.",
      background: "linear-gradient(135deg, #be185d, #7c3aed)",
      icon: "✦",
    },
  ];

  function next() {
    setCurrent((previous) =>
      Math.min(previous + 1, stories.length - 1)
    );
  }

  function handleTouchStart(event) {
  setTouchEnd(null);
  setTouchStart({
    x: event.targetTouches[0].clientX,
    y: event.targetTouches[0].clientY,
  });
}

function handleTouchMove(event) {
  if (!touchStart) return;

  setTouchEnd({
    x: event.targetTouches[0].clientX,
    y: event.targetTouches[0].clientY,
  });
}

function handleTouchEnd() {
  if (!touchStart || !touchEnd) return;

  const deltaX = touchStart.x - touchEnd.x;
  const deltaY = touchStart.y - touchEnd.y;

  // Only recognize deliberate horizontal swipes.
  if (Math.abs(deltaX) > 60 && Math.abs(deltaX) > Math.abs(deltaY) * 1.3) {
    if (deltaX > 0) {
      next();
    } else {
      previous();
    }
  }

  setTouchStart(null);
  setTouchEnd(null);
}

  function previous() {
    setCurrent((previous) =>
      Math.max(previous - 1, 0)
    );
  }

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "ArrowRight") {
        setCurrent((previous) =>
          Math.min(previous + 1, stories.length - 1)
        );
      }

      if (event.key === "ArrowLeft") {
        setCurrent((previous) =>
          Math.max(previous - 1, 0)
        );
      }

      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, stories.length]);

  async function shareStory() {
    const story = stories[current];

    const text = [
      "My WhatsApp Wrapped 2026",
      story.title,
      story.highlight,
      story.subtitle,
    ].join("\n");

    try {
      if (navigator.share) {
        await navigator.share({
          title: "My WhatsApp Wrapped",
          text,
        });
      } else {
        await navigator.clipboard.writeText(text);
        alert("Story copied to clipboard!");
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Unable to share story:", error);
      }
    }
  }

  const story = stories[current];

  return (
    <div
  className="story-overlay"
  onTouchStart={handleTouchStart}
  onTouchMove={handleTouchMove}
  onTouchEnd={handleTouchEnd}
>

      <div className="story-topbar">

        <div className="story-brand">
          <span>✦</span> WHATSAPP WRAPPED
        </div>

        <div className="story-progress">
          {stories.map((_, index) => (
            <button
              key={index}
              className="progress-track"
              onClick={() => setCurrent(index)}
              aria-label={`Go to story ${index + 1}`}
            >
              <span
                className={`progress-fill ${
                  index <= current ? "completed" : ""
                }`}
              />
            </button>
          ))}
        </div>

        <button
          className="close-story"
          onClick={onClose}
          aria-label="Close stories"
        >
          ✕
        </button>

      </div>

      <button
        className="story-side-control previous-control"
        onClick={previous}
        disabled={current === 0}
        aria-label="Previous story"
      >
        ‹
      </button>

      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          className="story-card"
          style={{ background: story.background }}
          initial={{ opacity: 0, x: 70, scale: 0.96 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: -70, scale: 0.96 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >

          {/* Animated eyebrow and icon */}
          <motion.div
            className="story-card-top"
            variants={textContainerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.p
              className="story-number"
              variants={textItemVariants}
            >
              {story.eyebrow}
            </motion.p>

            <motion.span
              className="story-icon"
              variants={textItemVariants}
            >
              {story.icon}
            </motion.span>
          </motion.div>

          {/* Main animated story text */}
          <motion.div
            className="story-content"
            variants={textContainerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.h1 variants={textItemVariants}>
              {story.title}
            </motion.h1>

            <motion.h2 variants={textItemVariants}>
              {story.highlight}
            </motion.h2>

            <motion.p variants={textItemVariants}>
              {story.subtitle}
            </motion.p>
          </motion.div>

          <div className="story-card-bottom">
            <span>YOUR GROUP · 2026</span>
            <span>{current + 1} / {stories.length}</span>
          </div>

          <div className="story-decoration">✦</div>

        </motion.div>
      </AnimatePresence>

      <button
        className="story-side-control next-control"
        onClick={next}
        disabled={current === stories.length - 1}
        aria-label="Next story"
      >
        ›
      </button>

      <div className="story-controls">

        <button
          className="story-navigation"
          onClick={previous}
          disabled={current === 0}
        >
          ← Previous
        </button>

        <button
          className="story-share"
          onClick={shareStory}
        >
          ↗ Share
        </button>

        <button
          className="story-navigation"
          onClick={next}
          disabled={current === stories.length - 1}
        >
          Next →
        </button>

      </div>

    </div>
  );
}
