# Nuria

Nuria is a nutrition journal for tracking meals, activity, weight and water. The mobile app offers personalized calorie and macronutrient targets, food photo and barcode scanning, and a chat-based nutrition coach. This repository contains the Expo app and its GraphQL and Socket.IO server.

## Screenshots

<p>
  <img src="docs/screenshots/home.webp" alt="Nuria dashboard with calorie and macro targets" width="220">
  <img src="docs/screenshots/coach.webp" alt="Nuria nutrition coach" width="220">
  <img src="docs/screenshots/progress.webp" alt="Nuria weight and activity progress" width="220">
</p>

## Run the server locally

You need Node.js 24, npm and a local MongoDB instance. MongoDB 7 is used in the example. For a containerized local database, run this in another terminal.

```sh
docker run --rm --name nuria-mongo -p 127.0.0.1:27017:27017 mongo:7
```

From the repository root, install from the lockfile, generate a local signing secret and build the server.

```sh
cd server
npm ci
cp .env.example .env
node -e 'const fs = require("node:fs"), crypto = require("node:crypto"); const env = fs.readFileSync(".env", "utf8"); fs.writeFileSync(".env", env.replace(/^JWT_SECRET=$/m, `JWT_SECRET=${crypto.randomBytes(32).toString("hex")}`), { mode: 0o600 });'
npm run build
npm start
```

Send a GraphQL request with a fictional onboarding profile to check the recommendation engine. It runs locally on the server.

```sh
curl --fail-with-body http://127.0.0.1:4000/graphql \
  -H 'Content-Type: application/json' \
  --data-binary '{"query":"{ getAppropriateDailyRecommendations(input: {gender: FEMALE, howManyWorkouts: THREE_FIVE, heightInCm: 170, weightInKg: 65, bornDate: \"1995-01-01\", goal: MAINTAIN_WEIGHT, specificDiet: CLASSIC}) { calories protein carbs fats healthScore } }"}'
```

## Run the app on the iOS simulator

Use macOS with Xcode, an installed iOS simulator runtime, CocoaPods and Bun 1.3. The native modules require an Expo development build. From the repository root in a second terminal, run the following.

```sh
cd app
bun install --frozen-lockfile
cp .env.example .env
bun run ios
```

The simulator connects to `http://127.0.0.1:4000` by default. Once the development build is installed, use `bun run start` to start Metro in later sessions. You can try onboarding and generate calorie targets with the local server.

To finish onboarding and open the dashboard with a fictional account, set `ENABLE_LOCAL_DEMO_LOGIN=true` in `server/.env` and `EXPO_PUBLIC_ENABLE_LOCAL_DEMO_LOGIN=true` in `app/.env`, then restart the server and Metro. Select **Continue with local demo** when the app prompts you to save your progress. Use an empty local database for this shared demo account. The server binds to loopback in demo mode and disables demo sign-in in production mode. Keep the demo server local and direct.

## Configure integrations

| Feature | Setup |
| --- | --- |
| Apple and Google sign-in | Set your app identifiers in `app/.env` and rebuild. Set `APPLE_CLIENT_ID` in `server/.env` to the audience issued by your Apple app, and `GOOGLE_CLIENT_IDS` to the accepted OAuth audiences. In the mobile app set the Google web and iOS OAuth client IDs. Android Firebase configuration is supplied using `ANDROID_GOOGLE_SERVICES_FILE`. |
| Photo uploads and image analysis | Add an S3 bucket and scoped credentials to `server/.env`. The current upload helpers make image URLs readable by downstream analysis providers, so use a separate development bucket with synthetic photos. |
| AI nutrition coach and food analysis | Configure `OPENAI_API_KEY` on the server. `OPENAI_FOOD_ANALYSIS_MODEL` can select an image-capable Responses API model available in your OpenAI project. |
| Barcode lookups | [Open Food Facts](https://openfoodfacts.github.io/documentation/docs/Product-Opener/api/) is available as a public fallback. Set provider keys on the server to use Barcode Lookup or Go-UPC. |
| Subscriptions | Use your own RevenueCat project and public SDK keys. Set up the offerings and the `Pro` entitlement expected by the app. Set `REVENUECAT_WEBHOOK_AUTHORIZATION` on the server to the exact Authorization header configured for `/api/revenuecat/webhook`. |
| Notifications, email and operations messaging | Use your own Expo project and push configuration, Mailtrap sender and Telegram bot. See both `.env.example` files for the values that the app and server read. |
| App links and attribution | Provide your own support and policy links. AppsFlyer and TikTok configuration is optional. `EXPO_PUBLIC_*` values are embedded in mobile builds, so use only values the provider intends to distribute to app clients. |

Rebuild the development client after changing native app identifiers or OAuth configuration. Build and sign device or store releases with your own Apple or Android account. For a physical device, use your own reachable backend address and authenticated sign-in. Use `EXPO_PUBLIC_WS_BACKEND_URL` if the server's Socket.IO address differs from its GraphQL address.

## Development checks

- Run `npm run codegen` from `server/` after editing GraphQL schema files, then `npm run build`.
- Run `bun run typecheck` from `app/` for the TypeScript check.
- Run `bunx expo export --platform ios` from `app/` to verify Metro and the bundled assets.

The app's screens are in `app/app/`. The backend entry point is `server/src/server.ts`, with its schema under `server/src/typeDefs/`. The recommendation calculation lives in `server/src/utils/dailyRecommendations/getAppropriateDailyRecommendations.ts`.

## License

The project source is released under the [MIT License](LICENSE). Third-party dependencies and brand marks are subject to their own terms.
