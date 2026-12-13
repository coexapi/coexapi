# Limits

## Set by Meta for coexistence numbers

| Limit | Value |
| --- | --- |
| Sending speed | 20 messages per second per number |
| Group chats | Not available through the API |
| Calls | Not available through the API |
| Free-form messages | Only within 24 hours of the customer's last message |
| History sync | Once, within 24 hours of connecting; 180 days of chats |
| Phone app inactivity | About 14 days, then Meta disconnects the number |
| New numbers | Meta limits how many different customers a new number can start conversations with each day, and raises the limit as the number builds a good record |

## Set by CoexAPI

| Limit | Value |
| --- | --- |
| Sends through the API | 1,000 per number per day by default (`429 daily_limit_reached`), reset at midnight UTC. Read receipts are not counted. Write to info@igineo.com to raise it |
| Webhook answer | 4 seconds. One immediate retry if your server answers 5xx at once or the connection drops; none after a timeout |
| Uploads | 20 MB |
| JSON bodies | 512 KB |
| Keys | One key per number |

## Quality

Meta rates each number GREEN, YELLOW or RED from how customers react to its messages (blocks and reports). `GET /number` returns `quality_rating`. When Meta flags or downgrades a number's quality, CoexAPI pauses `POST /messages` for that number (`403 number_paused`). The pause does not lift by itself: write to info@igineo.com once the cause is fixed. Receiving, templates, media and the phone app keep working.

To keep quality high: message only people who asked to hear from you, stop when they ask, and prefer utility templates to marketing.
