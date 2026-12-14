# Price, free messages and credit

## Price

- €0.003 for each message Meta accepts from `POST /messages`.
- Never more than €39 a month per number: see [Monthly cap](#monthly-cap).
- No monthly fee, no minimum, no contract.
- Meta's own fees are separate: Meta bills them to your business.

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

Card top-ups are not open yet. Until they are, `POST /billing/topup` and `PUT /billing/auto_topup` answer `503 billing_not_ready`. If you are close to your 200 free messages, write to info@igineo.com.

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

## Top up

```bash
curl -X POST $COEXAPI_BASE/billing/topup \
  -H "Authorization: Bearer $COEXAPI_KEY" -H "Content-Type: application/json" \
  -d '{"amount_eur": 10, "return_url": "https://example.com/done"}'
```

The response holds a `checkout_url`. Open it in a browser to pay.

## Automatic top-up

```bash
curl -X PUT $COEXAPI_BASE/billing/auto_topup \
  -H "Authorization: Bearer $COEXAPI_KEY" -H "Content-Type: application/json" \
  -d '{"enabled": true, "threshold_eur": 2, "amount_eur": 10}'
```

When the credit falls below the threshold, the saved card is charged the amount. It needs a card saved during a previous top-up; otherwise the call answers `409 no_saved_card`.

## Compared with a flat fee

CoexAPI stops at €39 a month per number, so it costs less than a €49 monthly fee at any volume. A lower flat fee can still cost less: a $12 monthly fee costs less than CoexAPI above about 3,700 messages a month on one number. See [Compare providers](https://coexapi.com/compare).
