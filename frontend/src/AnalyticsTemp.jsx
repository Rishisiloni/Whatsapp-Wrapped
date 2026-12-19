
import { Fragment } from "react";
import { motion } from "framer-motion";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
} from "recharts";

import "./AdvancedAnalytics.css";

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 30,
    scale: 0.97,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.65,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

function AdvancedAnalytics({ data }) {
  const leaderboard = data?.participant_leaderboard || [];
  const monthlyActivity = data?.monthly_activity || [];
  const heatmapData = data?.activity_heatmap || [];

  const weekdays = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];

  const hours = Array.from({ length: 24 }, (_, i) => i);

  // Organize activity by weekday and hour.
  const activityMap = {};

  heatmapData.forEach((item) => {
    activityMap[`${item.weekday}-${item.hour}`] =
      item.messages;
  });

  const maxMessages = Math.max(
    ...heatmapData.map((item) => item.messages || 0),
    1
  );

  const getIntensity = (messages) => {
    if (!messages) return 0;
    return Math.ceil((messages / maxMessages) * 5);
  };

  const tooltipStyle = {
    backgroundColor: "#17151f",
    border: "1px solid #ffffff25",
    borderRadius: "12px",
    color: "#ffffff",
    fontSize: "13px",
    padding: "10px 14px",
  };

  const axisStyle = {
    fill: "#aaa3b5",
    fontSize: 11,
  };

  return (
    <section className="advanced-analytics">

      <motion.div
        className="analytics-heading"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        variants={cardVariants}
      >
        <p className="analytics-eyebrow">
          BEHIND THE CONVERSATIONS
        </p>

        <h2>Group Activity Analytics</h2>

        <p className="analytics-subtitle">
          Discover how your group communicates.
        </p>
      </motion.div>

      {/* PARTICIPANT LEADERBOARD */}

      <motion.div
        className="analytics-card"
        variants={cardVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
      >
        <h3>🏆 Participant Leaderboard</h3>

        <p>Who contributes the most messages?</p>

        <div className="chart-container leaderboard-chart">
          {leaderboard.length > 0 ? (
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <BarChart
                data={leaderboard}
                layout="vertical"
                margin={{
                  top: 8,
                  right: 12,
                  left: 4,
                  bottom: 8,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#ffffff15"
                  horizontal={false}
                />

                <XAxis
                  type="number"
                  stroke="#aaa3b5"
                  tick={axisStyle}
                  tickLine={false}
                  axisLine={false}
                />

                <YAxis
                  type="category"
                  dataKey="name"
                  width={85}
                  stroke="#aaa3b5"
                  tick={{
                    ...axisStyle,
                    fontSize: 10,
                  }}
                  tickLine={false}
                  axisLine={false}
                />

                <Tooltip
                  contentStyle={tooltipStyle}
                  cursor={{ fill: "#ffffff0d" }}
                />

                <Bar
                  dataKey="messages"
                  name="Messages"
                  fill="#a855f7"
                  radius={[0, 8, 8, 0]}
                  maxBarSize={28}
                  isAnimationActive={true}
                  animationDuration={1000}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="analytics-empty">
              No participant data available.
            </p>
          )}
        </div>
      </motion.div>

      {/* MONTHLY ACTIVITY */}

      <motion.div
        className="analytics-card"
        variants={cardVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
      >
        <h3>📈 Monthly Activity</h3>

        <p>
          How has your group's activity changed over time?
        </p>

        <div className="chart-container monthly-chart">
          {monthlyActivity.length > 0 ? (
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <LineChart
                data={monthlyActivity}
                margin={{
                  top: 15,
                  right: 12,
                  left: -15,
                  bottom: 5,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#ffffff15"
                />

                <XAxis
                  dataKey="month"
                  stroke="#aaa3b5"
                  tick={axisStyle}
                  tickLine={false}
                  axisLine={false}
                  interval="preserveStartEnd"
                  minTickGap={15}
                />

                <YAxis
                  stroke="#aaa3b5"
                  tick={axisStyle}
                  tickLine={false}
                  axisLine={false}
                  width={42}
                />

                <Tooltip
                  contentStyle={tooltipStyle}
                  cursor={{ stroke: "#ffffff40" }}
                />

                <Line
                  type="monotone"
                  dataKey="messages"
                  name="Messages"
                  stroke="#a3e635"
                  strokeWidth={3}
                  dot={{
                    r: 3,
                    fill: "#a3e635",
                    strokeWidth: 0,
                  }}
                  activeDot={{
                    r: 7,
                    fill: "#a3e635",
                    stroke: "#ffffff",
                    strokeWidth: 2,
                  }}
                  isAnimationActive={true}
                  animationDuration={1200}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="analytics-empty">
              No monthly activity data available.
            </p>
          )}
        </div>
      </motion.div>

      {/* ACTIVITY HEATMAP */}

      <motion.div
        className="analytics-card heatmap-card"
        variants={cardVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
      >
        <h3>🔥 Group Activity Heatmap</h3>

        <p>When is your group most active?</p>

        <div className="heatmap-wrapper">

          <div className="heatmap">

            <div className="heatmap-corner" />

            {hours.map((hour) => (
              <div
                className="heatmap-hour"
                key={hour}
              >
                {hour % 3 === 0 ? hour : ""}
              </div>
            ))}

            {weekdays.map((day) => (
              <Fragment key={day}>

                <div className="heatmap-day">
                  {day.slice(0, 3)}
                </div>

                {hours.map((hour) => {
                  const messages =
                    activityMap[`${day}-${hour}`] || 0;

                  const intensity =
                    getIntensity(messages);

                  return (
                    <div
                      key={`${day}-${hour}`}
                      className={`heatmap-cell intensity-${intensity}`}
                      title={`${day}, ${hour}:00 — ${messages} messages`}
                      aria-label={`${day}, ${hour}:00, ${messages} messages`}
                    />
                  );
                })}

              </Fragment>
            ))}

          </div>

        </div>

        <div className="heatmap-legend">
          <span>Less</span>

          {[0, 1, 2, 3, 4, 5].map((level) => (
            <div
              key={level}
              className={`heatmap-cell intensity-${level}`}
            />
          ))}

          <span>More</span>
        </div>

        <p className="heatmap-hint">
          Each square represents one hour of the day.
        </p>

      </motion.div>

    </section>
  );
}

export default AdvancedAnalytics;
