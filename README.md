# GooseDM for JavaScript and TypeScript

The official SDK for the [GooseDM API](https://goosedm.com/docs/api). Set up comment-to-DM automations for Instagram and Facebook Pages,
read per-post stats and retry failed DMs from your own code. No dependencies. Works in Node 18+, Deno, Bun and
Cloudflare Workers. Keep your key on a server, never in a web page.

```sh
npm install goosedm
```

## Quick start

Make an API key at [goosedm.com/app/keys](https://goosedm.com/app/keys) and set it as `GOOSEDM_API_KEY`.

```ts
import { GooseDM } from "goosedm";

const goose = new GooseDM(); // or new GooseDM({ apiKey: "gdm_..." })

const { data: accounts } = await goose.listAccounts();
const { data: posts } = await goose.listRecentPosts(accounts[0].id);

await goose.createAutomation(accounts[0].id, {
  name: "Winter drop",
  keywords: "link, price",
  media_id: posts[0].id,
  opening_text: "Hey {username}, want the link?",
  opening_button: "Send me the link",
  link_text: "Here you go",
  link_button: "Open the link",
  link_url: "https://yourshop.com/winter",
});
```

## Errors

Every failed request throws a `GooseDMError` with the HTTP `status`, a `code` from the
[docs](https://goosedm.com/docs/api#errors) and a plain-English `message`.

```ts
import { GooseDMError } from "goosedm";

try {
  await goose.updateAutomation(id, { link_url: "not a link" });
} catch (e) {
  if (e instanceof GooseDMError && e.code === "invalid") console.log(e.message);
}
```

"Too many requests" (429) is tried again twice, each time after the wait the API asks for (10 seconds), and so are server errors on reads.
Change that with `maxRetries`, and the 30 second limit per request with `timeout`.

## Every method

| Method | What it does |
| --- | --- |
| `getUsage()` / `setEmailAlerts({ email_alerts })` | Your plan and how many DMs went out this month, and the emails for when DMs stop |
| `listAccounts()` / `getAccount(id)` | Connected Instagram accounts and Facebook Pages |
| `setTestMode(id, { test_mode })` / `listTestRuns(id)` | Record who would be messaged without sending anything |
| `disconnectAccount(id)` | Disconnect an account and delete its data |
| `listAutomations(id)` / `createAutomation(id, body)` | An account's automations: comments, Lives, DM keywords, story replies, shares, welcome messages |
| `getAutomation(id)` / `updateAutomation(id, changes)` / `duplicateAutomation(id)` / `deleteAutomation(id)` | One automation |
| `previewRewind(id)` / `rewindAutomation(id)` | Message people who commented before the automation existed |
| `getStarterQuestions(id)` / `setStarterQuestions(id, body)` | The questions shown when someone opens a chat |
| `listRecentPosts(id)` / `getSetup(id)` | Recent posts, to pick a `media_id`, and how far a new account's setup has got |
| `getAnalytics(id)` / `getAllAnalytics()` / `getPostStats(id)` / `getDailyStats(id)` | Comments, DMs, taps, link clicks, best times and Instagram's own numbers |
| `refreshInstagramInsights(id)` | Fetch Instagram's numbers again now (Instagram accounts only) |
| `listActivity(id, { only: "problems" })` / `retryDm(runId)` / `getQueue(id)` | What happened to each comment, retrying failed DMs, and what's waiting to send |
| `listConversations(id, { filter: "unread" })` / `getInboxCounts(id)` / `getConversation(id)` / `tagConversation(id, body)` / `replyToConversation(id, body)` | The Inbox |
| `listEmails(id)` / `deleteEmail(id)` | Emails people sent when an automation asked |
| `getReferral()` / `newReferralCode()` | Your referral link and its numbers |
| `request(method, path, body?, query?)` | Any route, for anything not listed |

The methods are made from the same list as the API docs and GooseDM's MCP server, so they always match the API.
The one thing without a method is the emails CSV download: `listEmails` has the same rows.

## Other ways in

- **AI assistants:** connect `https://goosedm.com/mcp` to Claude, ChatGPT, Claude Code, Cursor or VS Code. See [goosedm.com/ai](https://goosedm.com/ai).
- **Python:** `pip install goosedm`.
- **Anything else:** the [OpenAPI file](https://goosedm.com/openapi.json).

MIT licence. GooseDM is a trading name of Sneakspot Ltd and isn't part of Meta or Instagram.
