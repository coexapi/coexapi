# Price, free messages and credit

## Price

- €0.003 for each message Meta accepts from `POST /messages`.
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
- Each send is deducted when Meta accepts it.
- At zero credit, sends answer `402 insufficient_credit`. Receiving keeps working.

Card top-ups are not open yet. Until they are, `POST /billing/topup` and `PUT /billing/auto_topup` answer `503 billing_not_ready`. If you are close to your 200 free messages, write to info@igineo.com.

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

At €0.003 a message, CoexAPI costs less than a €49 monthly fee below about 16,000 messages a month per number, and less than a $12 monthly fee below about 3,700. Above that, a flat fee costs less: see [Compare providers](https://coexapi.com/compare).
