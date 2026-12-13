# Campus Circle

Mobile-first prototype for a student-team Swiggy case competition concept: scheduled hostel gate food drops with shared free-delivery thresholds, daily drop credits, and weekend Dineout voucher rewards.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in a mobile viewport (`390px` width).

## Prototype flow

- **Home (`/`)**: View weekly credits (`0 of 3 drops this week`) and today's gate drops (`1:00 PM`, `8:30 PM`, `11:00 PM`) with cut-off times and joined counts.
- **Drops & Menu (`/drop/[dropId]`, `/drop/[dropId]/[restaurantId]`)**: Choose an open drop, choose a restaurant, filter dishes (`Veg only` / `All`), and add to cart.
- **Cart (`/cart`)**: Review price breakup (`₹0` delivery when `4+` students join, otherwise `₹25`) and confirm prototype order.
- **Order Tracking (`/orders/[orderId]`)**: Step through `Placed` -> `Preparing` -> `At hostel gate` -> `Collected`. Only `Collected` awards `1` credit (max `1` per day).
- **Dineout (`/dineout`)**: At `3` weekly credits, unlock and redeem one weekend Dineout voucher (`25% off, maximum ₹300`) with a generated booking code.
- **My Activity (`/activity`)**: Review saved orders, credits, and Dineout bookings persisted in `localStorage`.
- **Auth Callback (`/auth/callback`)**: Placeholder callback route (`"Sign-in callback. Swiggy MCP not yet connected."`).
- **Demo Controls**: Built-in panel to move to next day, start a new week, add students to a drop, toggle drop open/closed status, and reset demo data.

Student prototype. Sample data. Not an official Swiggy product.
