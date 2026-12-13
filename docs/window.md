# The 24-hour window

WhatsApp lets a business send free-form messages through the API only for 24 hours after the customer's last message. Outside that window the API can send only approved templates.

## How it works

- Each message from the customer opens or restarts a 24-hour window for that customer.
- Inside the window you can send any message type.
- Outside it, a free-form send fails with Meta's error 131047 ("re-engagement message"). Send a [template](templates.md) instead.

## In coexistence

- Messages typed in the phone app do not open or extend the window for the API. A chat that is active on the phone can still be closed for your software.
- The phone app itself has no such limit: a person can always write from the phone.

## What to do in your code

- Store the time of the last customer message per customer, from the `messages` webhook.
- Before a free-form send, check that it is less than 24 hours old.
- If it is older, send a template, or leave the chat to a person on the phone.

## Cost

Meta charges template messages by category and country. Replies inside the window are free for the first 1,000 per number each month; beyond that Meta charges them. Meta's current rates: https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing
