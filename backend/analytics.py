import pandas as pd
import emoji
from collections import Counter
from parser import parse_chat
df = parse_chat("chat.txt")


# Total messages
total_messages = len(df)

# Messages sent by each participant
messages_per_person = df["sender"].value_counts()

# Most active participant
most_active_person = messages_per_person.idxmax()

print("Total Messages:", total_messages)

print("\nMessages Per Person:")
print(messages_per_person)

print("\nMost Active Participant:", most_active_person)


# Extract time-based information

df["hour"] = df["datetime"].dt.hour
df["day"] = df["datetime"].dt.day_name()
df["month"] = df["datetime"].dt.month_name()

# Messages per hour
hourly_activity = df["hour"].value_counts().sort_index()

# Messages per weekday
daily_activity = df["day"].value_counts()

# Messages per month
monthly_activity = df["month"].value_counts()

print("\nHourly Activity:")
print(hourly_activity)

print("\nWeekday Activity:")
print(daily_activity)

print("\nMonthly Activity:")
print(monthly_activity)

# Message length analytics
df["message_length"] = df["message"].str.len()

average_length = df["message_length"].mean()
longest_message = df.loc[df["message_length"].idxmax()]
shortest_message = df.loc[df["message_length"].idxmin()]

print("\nAverage Message Length:", round(average_length, 2))

print("\nLongest Message:")
print(longest_message[["sender", "message", "message_length"]])

print("\nShortest Message:")
print(shortest_message[["sender", "message", "message_length"]])

print("\nMost Verbose Participants:")
print(
    df.groupby("sender")["message_length"]
    .mean()
    .sort_values(ascending=False)
    .head(10)
)
# Participant contribution percentage
participant_percentage = (
    df["sender"].value_counts(normalize=True) * 100
)

print("\nParticipant Contribution (%):")
print(participant_percentage.round(2))

# One-word messages per participant
df["word_count"] = df["message"].str.split().str.len()

one_word_messages = (
    df[df["word_count"] == 1]
    .groupby("sender")
    .size()
    .sort_values(ascending=False)
)

print("\nMost One-Word Messages:")
print(one_word_messages.head(10))


# Extract emojis from messages
all_emojis = []

for message in df["message"].dropna():
    found_emojis = emoji.emoji_list(message)
    for item in found_emojis:
        all_emojis.append(item["emoji"])

# Overall emoji statistics
emoji_counts = Counter(all_emojis)

print("\nTotal Emojis Used:", len(all_emojis))

print("\nTop 10 Emojis:")
print(emoji_counts.most_common(10))


# Emoji usage per participant
df["emoji_count"] = df["message"].apply(
    lambda message: len(emoji.emoji_list(str(message)))
)

emoji_per_person = (
    df.groupby("sender")["emoji_count"]
    .sum()
    .sort_values(ascending=False)
)

print("\nEmoji Usage Per Participant:")
print(emoji_per_person.head(10))

# Most used emoji by each participant
print("\nFavourite Emoji Per Participant:")

for sender, group in df.groupby("sender"):
    emojis = []

    for message in group["message"].dropna():
        emojis.extend([
            item["emoji"] for item in emoji.emoji_list(str(message))
        ])

    if emojis:
        favourite = Counter(emojis).most_common(1)[0]
        print(f"{sender}: {favourite[0]} ({favourite[1]} times)")

# Conversation initiation analytics

df = df.sort_values("datetime").reset_index(drop=True)

# Time difference between consecutive messages
df["time_difference"] = df["datetime"].diff()

# A new conversation starts after 6 hours of inactivity
df["new_conversation"] = df["time_difference"] > pd.Timedelta(hours=6)

# First message of each conversation
conversation_starters = df[df["new_conversation"]]["sender"].value_counts()

print("\nConversation Starters:")
print(conversation_starters.head(10))

print("\nTotal Conversations:", df["new_conversation"].sum() + 1)



import re
from collections import Counter

# ==================================================
# 1. CONVERSATION ANALYTICS
# ==================================================

df = df.sort_values("datetime").reset_index(drop=True)

df["time_difference"] = df["datetime"].diff()

# New conversation after 6 hours of inactivity
df["new_conversation"] = (
    df["time_difference"].isna() |
    (df["time_difference"] > pd.Timedelta(hours=6))
)

conversation_starters = df[df["new_conversation"]]

print("\n========== CONVERSATION ANALYTICS ==========")

print("Total Conversations:", len(conversation_starters))

print("\nTop Conversation Starters:")
print(conversation_starters["sender"].value_counts().head(10))


# ==================================================
# 2. NIGHT OWL ANALYTICS
# ==================================================

df["hour"] = df["datetime"].dt.hour

night_messages = df[
    (df["hour"] >= 22) | (df["hour"] < 6)
]

print("\n========== NIGHT OWLS ==========")

print("Total Night Messages:", len(night_messages))

print("\nMost Active Night Participants:")
print(night_messages["sender"].value_counts().head(10))


# ==================================================
# 3. MOST ACTIVE DATE
# ==================================================

daily_counts = df.groupby(
    df["datetime"].dt.date
).size().sort_values(ascending=False)

print("\n========== DAILY RECORDS ==========")

print("Busiest Date:", daily_counts.index[0])
print("Messages on Busiest Date:", daily_counts.iloc[0])

print("\nTop 10 Most Active Dates:")
print(daily_counts.head(10))


# ==================================================
# 4. MEDIA SHARING ANALYTICS
# ==================================================

media_messages = df[
    df["message"].str.contains(
        "<Media omitted>", case=False, na=False
    )
]

print("\n========== MEDIA ANALYTICS ==========")

print("Total Media Messages:", len(media_messages))

print("\nMost Media-Sharing Participants:")
print(media_messages["sender"].value_counts().head(10))


# ==================================================
# 5. LINK SHARING ANALYTICS
# ==================================================

df["link_count"] = df["message"].str.count(
    r"https?://\S+|www\.\S+"
)

print("\n========== LINK ANALYTICS ==========")

print("Total Links Shared:", df["link_count"].sum())

print("\nTop Link-Sharing Participants:")
print(
    df.groupby("sender")["link_count"]
    .sum()
    .sort_values(ascending=False)
    .head(10)
)


# ==================================================
# 6. WORD FREQUENCY ANALYTICS
# ==================================================

stopwords = {
    "the", "is", "are", "was", "were", "a", "an",
    "and", "or", "to", "of", "in", "on", "for",
    "it", "this", "that", "i", "you", "he", "she",
    "we", "they", "me", "my", "your", "our",
    "hai", "ho", "ka", "ki", "ke", "ko", "se",
    "me", "nahi", "na", "ha", "haan", "aur"
}

all_words = []

for message in df["message"].dropna():
    words = re.findall(r"\b[\w']+\b", message.lower())

    for word in words:
        if word not in stopwords and len(word) > 2:
            all_words.append(word)

word_counts = Counter(all_words)

print("\n========== WORD ANALYTICS ==========")

print("Total Words:", len(all_words))

print("\nTop 20 Most Used Words:")
print(word_counts.most_common(20))


# ==================================================
# 7. PARTICIPANT SUMMARY
# ==================================================

participant_summary = df.groupby("sender").agg(
    total_messages=("message", "count"),
    avg_message_length=("message_length", "mean"),
    total_emojis=("emoji_count", "sum"),
    total_words=("word_count", "sum"),
    total_links=("link_count", "sum")
)

participant_summary["message_percentage"] = (
    participant_summary["total_messages"] /
    len(df) * 100
)

print("\n========== PARTICIPANT SUMMARY ==========")

print(
    participant_summary
    .sort_values("total_messages", ascending=False)
    .round(2)
    .head(15)
)


# ==================================================
# 8. MONTHLY ACTIVITY IN CHRONOLOGICAL ORDER
# ==================================================

monthly_activity = (
    df.groupby(df["datetime"].dt.to_period("M"))
    .size()
)

print("\n========== MONTHLY ACTIVITY ==========")
print(monthly_activity)
