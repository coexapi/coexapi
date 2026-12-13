# Meta Tech Provider: what it means

Meta lets only two kinds of company connect other businesses' WhatsApp numbers to the Cloud API: Solution Partners and Tech Providers. A coexistence connection always passes through one of them.

## What Meta checks

To become a Tech Provider a company must:

- pass Meta's business verification, with its legal documents;
- build an app that uses Embedded Signup;
- pass Meta's App Review for the permissions `whatsapp_business_messaging` and `whatsapp_business_management`, showing how the app uses them and how it handles data;
- accept Meta's Platform Terms and data processing terms.

Meta describes the programme here: https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/get-started-for-tech-providers

## CoexAPI

CoexAPI is operated by Igineo S.r.l., Angera (VA), Italy, VAT number IT03776470126.

- Meta has verified the business.
- Meta approved the CoexAPI app for `whatsapp_business_messaging` and `whatsapp_business_management` on 10 December 2026.

## What a Tech Provider can and cannot do

| | |
| --- | --- |
| Connect your number with your consent, through Meta's own window | Yes |
| Send and receive on your number through the API, on your instructions | Yes |
| Own your number or your WhatsApp Business Account | No: they stay yours |
| Pay or mark up Meta's message fees | No: Meta bills you directly |
| Keep access after you disconnect in the app | No |

## Tech Provider, Tech Partner, Solution Partner

Meta's overview: https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/overview

| Level | Difference |
| --- | --- |
| Tech Provider | Connects customers through Embedded Signup. Customers pay Meta directly |
| Tech Partner | A Tech Provider that is, or is eligible to become, a Meta Business Partner |
| Solution Partner | A Meta Business Partner with a credit line: it can invoice customers for Meta's fees itself |

Igineo S.r.l. is a Tech Provider. The level does not change what the API can do on your number.
