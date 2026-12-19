
import pandas as pd
import emoji
import re
from collections import Counter
from parser import parse_chat


# ==========================================
# 1. PERSONALIZED GROUP AWARDS
# ==========================================

def generate_awards(df):

    awards = []

    if df.empty:
        return awards

    data = df.copy()
    data = data.sort_values("datetime")

    data["message"] = data["message"].fillna("").astype(str)
    data["message_length"] = data["message"].str.len()

    message_counts = data["sender"].value_counts()

    # 1. Main Character
    winner = message_counts.idxmax()

    awards.append({
        "title": "The Main Character",
        "winner": winner,
        "value": int(message_counts.max()),
        "description": "Sent the most messages in the group."
    })

    # 2. Essay Writer
    avg_lengths = data.groupby("sender")["message_length"].mean()

    eligible = message_counts[message_counts >= 10].index
    avg_lengths = avg_lengths.loc[
        avg_lengths.index.intersection(eligible)
    ]

    if not avg_lengths.empty:
        winner = avg_lengths.idxmax()

        awards.append({
            "title": "The Essay Writer",
            "winner": winner,
            "value": round(float(avg_lengths.max()), 1),
            "description": "Writes the longest messages on average."
        })

    # 3. Question Master
    question_counts = (
        data.assign(questions=data["message"].str.count(r"\?"))
        .groupby("sender")["questions"]
        .sum()
    )

    if not question_counts.empty and question_counts.max() > 0:
        winner = question_counts.idxmax()

        awards.append({
            "title": "The Question Master",
            "winner": winner,
            "value": int(question_counts.max()),
            "description": "Asked the most questions."
        })

    # 4. Link Distributor
    link_counts = data[
        data["message"].str.contains(
            r"https?://|www\.",
            case=False,
            regex=True,
            na=False
        )
    ]["sender"].value_counts()

    if not link_counts.empty:
        winner = link_counts.idxmax()

        awards.append({
            "title": "The Link Distributor",
            "winner": winner,
            "value": int(link_counts.max()),
            "description": "Shared the most links."
        })

    # 5. Media Spammer
    media_counts = data[
        data["message"].str.contains(
            r"<Media omitted>",
            case=False,
            regex=True,
            na=False
        )
    ]["sender"].value_counts()

    if not media_counts.empty:
        winner = media_counts.idxmax()

        awards.append({
            "title": "The Media Spammer",
            "winner": winner,
            "value": int(media_counts.max()),
            "description": "Shared the most media."
        })

    # 6. Midnight Messenger
    night_data = data[
        (data["datetime"].dt.hour >= 22) |
        (data["datetime"].dt.hour < 6)
    ]

    night_counts = night_data["sender"].value_counts()

    if not night_counts.empty:
        winner = night_counts.idxmax()

        awards.append({
            "title": "The Midnight Messenger",
            "winner": winner,
            "value": int(night_counts.max()),
            "description": "Was most active between 10 PM and 6 AM."
        })

    # 7. Double Texter
    previous_sender = data["sender"].shift(1)

    double_texts = data[
        data["sender"] == previous_sender
    ]["sender"].value_counts()

    if not double_texts.empty:
        winner = double_texts.idxmax()

        awards.append({
            "title": "The Double Texter",
            "winner": winner,
            "value": int(double_texts.max()),
            "description": "Frequently sent consecutive messages."
        })

    # 8. Emoji Machine
    emoji_counts = {}

    for sender, messages in data.groupby("sender"):

        count = sum(
            len(emoji.emoji_list(message))
            for message in messages["message"]
        )

        emoji_counts[sender] = count

    if emoji_counts and max(emoji_counts.values()) > 0:
        winner = max(emoji_counts, key=emoji_counts.get)

        awards.append({
            "title": "The Emoji Machine",
            "winner": winner,
            "value": int(emoji_counts[winner]),
            "description": "Used the most emojis."
        })

    return awards


# ==========================================
# 2. GENERATE GROUP INSIGHTS
# ==========================================

def generate_insights(df):

    if df.empty:
        raise ValueError("No messages found in chat.")

    df = df.copy()

    df["message"] = df["message"].fillna("").astype(str)

    insights = {}

    # --------------------------------------
    # GROUP OVERVIEW
    # --------------------------------------

    total_messages = len(df)

    total_participants = df["sender"].nunique()

    start_date = df["datetime"].min().strftime("%d %b %Y")
    end_date = df["datetime"].max().strftime("%d %b %Y")

    insights["group_overview"] = {
        "total_messages": int(total_messages),
        "total_participants": int(total_participants),
        "date_range": {
            "start": start_date,
            "end": end_date
        }
    }

    # --------------------------------------
    # MOST ACTIVE PARTICIPANT
    # --------------------------------------

    message_counts = df["sender"].value_counts()

    most_active_name = message_counts.idxmax()
    most_active_count = int(message_counts.max())

    percentage = round(
        (most_active_count / total_messages) * 100, 2
    )

    insights["most_active"] = {
        "name": most_active_name,
        "messages": most_active_count,
        "percentage": percentage
    }

    # --------------------------------------
    # MOST VERBOSE PARTICIPANT
    # --------------------------------------

    df["message_length"] = df["message"].str.len()

    avg_length = df.groupby("sender")["message_length"].mean()

    verbose_name = avg_length.idxmax()

    insights["most_verbose"] = {
        "name": verbose_name,
        "average_characters": round(
            float(avg_length.max()), 2
        )
    }

    # --------------------------------------
    # NIGHT OWL
    # --------------------------------------

    night_messages = df[
        (df["datetime"].dt.hour >= 22) |
        (df["datetime"].dt.hour < 6)
    ]

    night_counts = night_messages["sender"].value_counts()

    if not night_counts.empty:
        night_name = night_counts.idxmax()
        night_count = int(night_counts.max())
    else:
        night_name = "Nobody"
        night_count = 0

    insights["night_owl"] = {
        "name": night_name,
        "night_messages": night_count
    }

    # --------------------------------------
    # EMOJI CHAMPION
    # --------------------------------------

    participant_emojis = {}

    all_emojis = []

    for sender, messages in df.groupby("sender"):

        sender_emojis = []

        for message in messages["message"]:
            found = [
                item["emoji"]
                for item in emoji.emoji_list(message)
            ]

            sender_emojis.extend(found)
            all_emojis.extend(found)

        participant_emojis[sender] = len(sender_emojis)

    if participant_emojis and max(participant_emojis.values()) > 0:

        emoji_winner = max(
            participant_emojis,
            key=participant_emojis.get
        )

        emoji_count = participant_emojis[emoji_winner]

    else:
        emoji_winner = "Nobody"
        emoji_count = 0

    insights["emoji_champion"] = {
        "name": emoji_winner,
        "emoji_count": int(emoji_count)
    }

    # --------------------------------------
    # ONE WORD SPECIALIST
    # --------------------------------------

    one_word = df[
        df["message"].str.strip().str.split().str.len() == 1
    ]

    one_word_counts = one_word["sender"].value_counts()

    if not one_word_counts.empty:
        one_word_name = one_word_counts.idxmax()
        one_word_count = int(one_word_counts.max())
    else:
        one_word_name = "Nobody"
        one_word_count = 0

    insights["one_word_specialist"] = {
        "name": one_word_name,
        "one_word_messages": one_word_count
    }

    # --------------------------------------
    # PEAK HOUR
    # --------------------------------------

    hourly_counts = df["datetime"].dt.hour.value_counts()

    peak_hour = int(hourly_counts.idxmax())

    insights["peak_hour"] = {
        "hour": peak_hour,
        "messages": int(hourly_counts.max())
    }

    # --------------------------------------
    # MOST ACTIVE WEEKDAY
    # --------------------------------------

    weekday_counts = df["datetime"].dt.day_name().value_counts()

    insights["most_active_weekday"] = {
        "day": weekday_counts.idxmax(),
        "messages": int(weekday_counts.max())
    }

    # --------------------------------------
    # TOP EMOJIS
    # --------------------------------------

    insights["top_emojis"] = [
        {
            "emoji": e,
            "count": count
        }
        for e, count in Counter(all_emojis).most_common(10)
    ]

    # --------------------------------------
    # PERSONALIZED AWARDS
    # --------------------------------------

    insights["awards"] = generate_awards(df)


    # --------------------------------------
    # PARTICIPANT LEADERBOARD
    # --------------------------------------

    participant_stats = (
        df.groupby("sender")
        .agg(
            total_messages=("message", "count"),
            average_message_length=("message_length", "mean")
        )
        .reset_index()
    )

    participant_stats["percentage"] = (
        participant_stats["total_messages"] / len(df) * 100
    )

    participant_stats = participant_stats.sort_values(
        by="total_messages",
        ascending=False
    )

    insights["participant_leaderboard"] = [
        {
            "name": row["sender"],
            "messages": int(row["total_messages"]),
            "percentage": round(float(row["percentage"]), 2),
            "average_message_length": round(
                float(row["average_message_length"]), 2
            )
        }
        for _, row in participant_stats.head(10).iterrows()
    ]
    

    # --------------------------------------
    # MONTHLY ACTIVITY TRENDS
    # --------------------------------------

    monthly_counts = (
        df.groupby(df["datetime"].dt.to_period("M"))
        .size()
        .sort_index()
    )

    insights["monthly_activity"] = [
        {
            "month": str(month),
            "messages": int(count)
        }
        for month, count in monthly_counts.items()
    ]
    
    # --------------------------------------
    # ACTIVITY BY DAY AND HOUR
    # --------------------------------------

    activity = (
        df.assign(
            weekday=df["datetime"].dt.day_name(),
            hour=df["datetime"].dt.hour
        )
        .groupby(["weekday", "hour"])
        .size()
        .reset_index(name="messages")
    )

    insights["activity_heatmap"] = [
        {
            "weekday": row["weekday"],
            "hour": int(row["hour"]),
            "messages": int(row["messages"])
        }
        for _, row in activity.iterrows()
    ]


    return insights


# ==========================================
# 3. TESTING
# ==========================================

if __name__ == "__main__":

    df = parse_chat("chat.txt")

    results = generate_insights(df)

    print("\n========== GROUP INSIGHTS ==========\n")

    for key, value in results.items():

        if key != "awards":
            print(f"{key}: {value}")

    print("\n========== PERSONALIZED AWARDS ==========\n")

    for award in results["awards"]:

        print(f"🏆 {award['title']}")
        print(f"Winner: {award['winner']}")
        print(f"Value: {award['value']}")
        print(f"Description: {award['description']}")
        print("-" * 40)
