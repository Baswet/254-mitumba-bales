# Customer ratings and reviews

## What customers see
- Every bale card and bale page shows the **254 rating**: our own score from 3.0 to 4.8 (`assets/js/data/bale-ratings.js`, changed in the bale editor). It starts from the grade and moves with what we know: counted items, our own video, a posted price, origin and value per item (`tools/make_bale_ratings.mjs`). It carries no review count and is never sent to search engines as a customer rating.
- Customer averages are separate. They appear on the bale page once a review is approved, and no customer rating is ever made up.
- Each bale page has **Customer feedback**: average, star spread, the first reviews and *Write a review*. *See all* opens `reviews.html` with sorting, a star filter and *Show more reviews*.
- Averages are calculated from approved reviews. No rating is typed in by hand.

## The review desk
Start the campaign manager and open **Reviews** (http://127.0.0.1:5264/reviews):

    node tools/campaigns/server.mjs

| Job | Where |
|---|---|
| Record an order and get its order number | Orders |
| Invite the customer to review | Orders → Copy the review invitation (only for completed orders) |
| Enter a review that arrived on WhatsApp | Waiting → Add a review a customer sent on WhatsApp, then paste the message |
| Approve, reject, mark as spam | Waiting |
| Handle a report | Reported |
| Averages, and bales without reviews | Bale ratings |

Approving writes `assets/js/data/ratings.js` and rebuilds the page scripts. Customers see it once the change is committed and pushed.

## Rules (`tools/reviews/store.mjs`)
- **Verified purchase** is set by the service when the order number belongs to a completed order that contains the bale. Cancelling the order removes the badge.
- One review per bale on each order. Without an order: one per bale and visitor in 30 days.
- Refused: robots (hidden field, under 3 seconds), more than 5 reviews an hour, repeated wording, phone numbers. Links are marked "Looks like spam" for the moderator.
- A customer can edit their review for 30 days on the device they used. It then waits for approval again.
- Customer name, phone, order number and network address are never published. The network address is stored only as a one-way mark.

## Data
`private/reviews.sqlite` holds orders and reviews. It is ignored by Git, so **copy it to a safe place regularly**. Demonstration reviews are in their own table, show only with `?demo=1` on this computer, and the build stops if one ever reaches the published file.

## Two ways to run
1. **Now (GitHub Pages).** GitHub Pages serves files only, so *Send* opens WhatsApp with the review typed out. The team pastes it into the desk.
2. **With a server (Node 22.13 or newer).** Run `tools/reviews/serve.mjs` with the settings described at its top, then put its https address in `assets/js/data/review-service.js`. Reviews then arrive in the desk by themselves and approved ratings show at once.

Tests: `node --test tools/reviews/test.mjs`
