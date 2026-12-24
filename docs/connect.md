# Connect a number

Connecting takes a few minutes and is done by the person who holds the phone.

## Before you start

- Update the WhatsApp Business app to version 2.24.17 or later.
- Keep the phone on, unlocked and online until the end.
- Have the Facebook login that manages the business ready.
- Make sure only WhatsApp Business uses that number on the phone, not regular WhatsApp.

## Steps

1. Open https://coexapi.com/connect, enter your email, accept the terms and press Continue with Meta.
2. Meta's page opens in the same tab. Log in with Facebook and choose or create the business portfolio.
3. Enter the phone number. Meta recognises that it is active in the WhatsApp Business app and offers to connect the app.
4. On the phone, open WhatsApp Business and scan the QR code shown on Meta's page.
5. Choose whether to share your chat history. Without it, [history sync](history.md) is not possible later.
6. Press the last button on Meta's page to complete the setup: Meta then returns you to CoexAPI. If you leave Meta's page before that, the connection is not confirmed.
7. Back on the CoexAPI page, copy the API key. It is shown once.

## After connecting

- Store the key as a secret. If you lose it, create a new key in your account (https://coexapi.com/account), or connect the number again: you get a new key and the old one stops working.
- Add a payment method for the new WhatsApp Business Account in WhatsApp Manager. Without it Meta refuses paid messages, such as templates.
- [Set your webhook](webhooks.md), then request [history and contacts](history.md) within 24 hours if you want them.

## If something goes wrong

| What you see | What to do |
| --- | --- |
| The phone says "Complete the setup" and the page never shows the key | Meta's page was left before the last step. Start the connection again and finish it |
| The verification code never arrives on the phone | The number is still registered on the API with another provider. Remove it there first |
| Messages received during the connection show an error on the API | Normal for a few minutes. Messages are still in the phone app |
| The page says the number is already connected | Connecting again issues a new key and disables the old one |
