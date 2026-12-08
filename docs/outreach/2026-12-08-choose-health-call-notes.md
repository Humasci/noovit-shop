# Choose Health call with Matthew McDermott (8 Dec 2026): notes and decisions

## What we learned
1. **Customer flow:** the customer scans the QR code in the kit → registration page → enters name, sex, date of birth,
   home address and kit ID → this creates the lab order, and Choose Health's physician signs the requisition.
2. **Results:** go to the customer's patient portal. There is a consent toggle ("share results with Noovit?") that
   **can be switched off** so results go only to the customer (owner asked for this; matches our privacy promise).
3. **API with standard kits: allowed, no minimum.** The 100-unit minimum applies only to customisation (panel or
   packaging). **Kits sold in the meantime count toward the 100**, and they are flexible about when we switch.
4. **Manual ordering now:** we can ship kits from the retailer portal straight away; the account has a **$75 credit**
   to try the process (finger-prick or arm collection) and see both the patient and the provider side.
5. **Critical results:** their state-licensed physician reviews every result; if something is critical (e.g. very
   high blood sugar) they contact the customer directly. Matthew said "speak to your provider, which would be you":
   **to clarify in writing** that Noovit is not a medical provider and the customer is told to follow up with their own
   doctor (or Choose Health's clinicians).
6. Something was discontinued for low compliance (not clear from the notes which service): confirm it isn't one of our five kits.

## Decisions / implications for the site
- **We can sell kits without the API:** paid kit orders already wait in Admin → Fulfilment with a "Copy for Choose
  Health" block; place them by hand in the retailer portal. API later (no minimum).
- **Date of birth may not be needed at our checkout:** the customer gives DOB and sex at registration. If Choose
  Health confirms a dropship order needs only the ship-to details, we drop DOB from our kit form (keep an 18+ check),
  so we hold less personal data. (Sex stays only to stop women-only / men-only kits going to the wrong person.)
- **Copy to add once confirmed:** "A licensed physician reviews your results. If anything needs urgent attention, they
  contact you directly. Share your results with your own doctor."
- White label: later, once ~20+ kits show demand (sales so far count toward the 100).

## To ask by email (after the call)
- Confirm the results-sharing toggle is **off** on our account.
- API documentation + sandbox keys; any agreement to sign (BAA needed? we never receive results).
- Does an API / portal dropship order need the customer's DOB and sex, or only the shipping address?
- Critical-result wording: customer told to see their own doctor, not Noovit.
- Is the standard box neutral and the outer mailer plain?
- Which service was discontinued?
- UK owner: demo kit (no lab processing) to see the box and registration, or results-portal demo with sample data.
