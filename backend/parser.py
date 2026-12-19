
import re
import pandas as pd
from datetime import datetime


# Supported WhatsApp timestamp formats
DATE_TIME_FORMATS = [
    "%d/%m/%y %I:%M %p",
    "%d/%m/%Y %I:%M %p",
    "%d/%m/%y %H:%M",
    "%d/%m/%Y %H:%M",
]


def parse_datetime(date, time):
    """
    Convert WhatsApp date and time into a Python datetime.
    """

    time = time.replace("\u202f", " ").replace("\u00a0", " ").strip()
    value = f"{date} {time}"

    for fmt in DATE_TIME_FORMATS:
        try:
            return datetime.strptime(value, fmt)
        except ValueError:
            continue

    return None


def parse_chat(file_path):

    # 1. Read file with encoding fallback
    data = None

    for encoding in ["utf-8-sig", "utf-8", "cp1252", "latin-1"]:
        try:
            with open(file_path, "r", encoding=encoding) as file:
                data = file.readlines()
            break
        except UnicodeDecodeError:
            continue

    if data is None:
        raise ValueError("Unable to decode the uploaded chat file.")

    # 2. Match the beginning of a WhatsApp message
    timestamp_pattern = re.compile(
        r"^(\d{1,2}/\d{1,2}/\d{2,4}),\s*"
        r"(\d{1,2}:\d{2}\s*(?:[ap]\.?m\.?)?)\s+-\s+"
        r"(.*)$",
        re.IGNORECASE
    )

    messages = []
    system_events = 0
    invalid_timestamps = 0

    current_message = None

    # 3. Process each line
    for raw_line in data:

        line = raw_line.rstrip("\r\n")

        match = timestamp_pattern.match(line)

        if match:

            # Save previous message
            if current_message is not None:
                messages.append(current_message)

            date, time, content = match.groups()

            date_time = parse_datetime(date, time)

            if date_time is None:
                current_message = None
                invalid_timestamps += 1
                continue

            # Split sender and message
            if ": " in content:
                sender, message = content.split(": ", 1)

                current_message = {
                    "datetime": date_time,
                    "sender": sender,
                    "message": message
                }

            else:
                # WhatsApp system event
                current_message = None
                system_events += 1

        else:

            # Continuation of previous multiline message
            if current_message is not None:
                current_message["message"] += "\n" + line

    # 4. Save final message
    if current_message is not None:
        messages.append(current_message)

    # 5. Create DataFrame
    df = pd.DataFrame(
        messages,
        columns=["datetime", "sender", "message"]
    )

    # 6. Remove invalid or empty records
    df = df.dropna(subset=["datetime", "sender", "message"])
    df = df[df["sender"].str.strip() != ""]
    df = df.reset_index(drop=True)

    # 7. Print parsing summary
    print("Total messages:", len(df))
    print("System events:", system_events)
    print("Invalid timestamps:", invalid_timestamps)

    return df
