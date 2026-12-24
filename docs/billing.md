# Price, free messages and credit

## Price

- €0.003 for each message Meta accepts from `POST /messages`.
- Never more than €39 a month per number: see [Monthly cap](#monthly-cap).
- No monthly fee, no minimum, no contract.
- Meta's own fees are separate: Meta bills them to your business.

Calculator and examples: [Pricing](https://coexapi.com/pricing).

## What is counted

| Counted | Not counted |
| --- | --- |
| Each message sent through the API that Meta accepts (the response holds a message id) | Messages you receive |
| Templates sent through the API | Messages typed in the phone app |
| | Read receipts, media uploads and downloads, template management |
| | Sends that Meta refuses |

## Free messages

The first 200 messages of each number are free, once, with no card. `GET /account` shows how many are left in its `credit` block.

## Credit

After the free messages, sending uses prepaid credit.

- Top-ups are from €10 (3,333 messages) to €1,000.
- Each send is deducted when Meta accepts it, up to the monthly cap.
- At zero credit, sends answer `402 insufficient_credit`, unless the number has reached its monthly cap. Receiving keeps working.

Top up by card in your account (https://coexapi.com/account), Billing tab, or [with an API call](#top-up). The credit arrives within a minute after the payment.

We email you when 40 free messages or fewer are left, when the credit is running out, when sending stops and after every payment. The emails go to the address you sign in with.

## Monthly cap

A number never pays more than €39 in a calendar month.

- The month is the calendar month in UTC.
- When the sends deducted for a number in the month reach €39, which is 13,000 messages, the other sends of that month are not deducted.
- The count restarts on the first day of each month.
- The 200 free messages are not part of the count.
- The send that reaches the cap pays only the part still missing to €39.
- After the cap, sends go through even at zero credit: no `402 insufficient_credit` for the rest of the month.
- The cap is per number. Meta's fees are not part of it.
- The daily limit still applies: 1,000 API sends a day to start, raised on request. See [Limits](limits.md).

`GET /account` shows the cap in its `credit` block:

```json
"monthly_cap": { "amount": 39, "charged_this_month": 12.345, "reached": false }
```

`charged_this_month` is in euro: what has been deducted from the credit since the first day of the month, free messages excluded. `reached` turns true when it gets to `amount`. `messages_covered_by_balance` does not take the cap into account.

## Billing details

Before the first top-up, enter your billing details once in your account (https://coexapi.com/account), Billing tab. We use them for the invoice.

VAT is added to the credit you buy:

- 22% in Italy.
- 22% in another country of the European Union, without a valid VAT number.
- None with a valid VAT number of another country of the European Union, or outside the European Union.

## Top up

```bash
curl -X POST $COEXAPI_BASE/billing/topup \
  -H "Authorization: Bearer $COEXAPI_KEY" -H "Content-Type: application/json" \
  -d '{"amount_eur": 10, "return_url": "https://example.com/done", "save_card": true}'
```

The response holds a `checkout_url` and `vat_rate`, the VAT percentage added to the amount. Open the address in a browser to pay.

- `"save_card": true` keeps the card for automatic top-ups. Leave it out to pay once.
- Without billing details the call answers `409 billing_details_missing`.

## Automatic top-up

```bash
curl -X PUT $COEXAPI_BASE/billing/auto_topup \
  -H "Authorization: Bearer $COEXAPI_KEY" -H "Content-Type: application/json" \
  -d '{"enabled": true, "threshold_eur": 2, "amount_eur": 10}'
```

When the credit falls below the threshold, the saved card is charged the amount. It needs a saved card: save it with `save_card` during a top-up, or in your account; otherwise the call answers `409 no_saved_card`.

- It starts only when fewer than 20 free messages are left.
- If the credit is already below the threshold when you turn it on, it starts at once.
- If the card is refused we email you and try again at most once a day, up to three more times. A new card or a top-up by hand starts it again.
- If a send arrives while the credit is over and automatic top-up is on, the answer is `402 insufficient_credit` with `auto_topup_started: true` in the error: send the message again after a few seconds.

## Compared with a flat fee

CoexAPI stops at €39 a month per number, so it costs less than a €49 monthly fee at any volume. A lower flat fee can still cost less: a $12 monthly fee costs less than CoexAPI above about 3,700 messages a month on one number. See [Compare providers](https://coexapi.com/compare).
