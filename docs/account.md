# Account, number and key

## GET /account

```bash
curl $COEXAPI_BASE/account -H "Authorization: Bearer $COEXAPI_KEY"
```

Returns four blocks: `number` (connection status), `webhook` (address, result of the last delivery, `failures_since_last_success`), `credit` (free messages left, prepaid balance, `daily_limit`, `monthly_cap`) and `usage` (messages sent this month and today). Days are counted in UTC.

## GET /number

Returns Meta's view of the number: `display_phone_number`, `verified_name`, `quality_rating` and `status`.

## The key

- Keys start with `cx_live_`. One key belongs to one number.
- Send it on every request: `Authorization: Bearer cx_live_...`.
- Keep it on a server, as a secret. The API sends no CORS headers on purpose: it cannot be called from a web page.

## POST /key/rotate

Returns a new key, shown once. The previous key stops working at once.

## Lost key

Connect the number again at https://coexapi.com/connect with the same email. You get a new key and the old one stops working. Your webhook address, your credit and your remaining free messages stay with the number.

## Several numbers

Connect each number on its own. Each gets its own key, its own 200 free messages and its own credit. The free messages are given once per phone number.
