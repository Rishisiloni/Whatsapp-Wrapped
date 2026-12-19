
from parser import parse_chat

# Test using a separate sample file
sample_data = """\
19/12/26, 10:30 pm - Rahul: Hello everyone
How are you?
19/12/26, 10:35 pm - Priya: I am fine 😊
20/12/2026, 09:15 - Rahul: Testing 24-hour format
19/12/26, 10:40 pm - Messages and calls are end-to-end encrypted.
19/12/26, 10:45 pm - Priya: Price is ₹500: final offer
"""

with open("sample_chat.txt", "w", encoding="utf-8") as file:
    file.write(sample_data)

df = parse_chat("sample_chat.txt")

print("\nParsed messages:")
print(df.to_string(index=False))

print("\nTotal parsed messages:", len(df))
