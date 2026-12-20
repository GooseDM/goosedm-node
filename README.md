# GooseDM for JavaScript and TypeScript

The official SDK for the [GooseDM API](https://goosedm.com/docs/api). Set up Instagram comment-to-DM automations,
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

"Too many requests" (429) is tried again twice, after 10 and then 30 seconds, and so are server errors on reads.
Change that with `maxRetries`, and the 30 second limit per request with `timeout`.

## Every method

| Method | What it does |
| --- | --- |
| `getUsage()` | Your plan and how many DMs went out this month |
| `listAccounts()` / `getAccount(id)` | Connected Instagram accounts |
| `setTestMode(id, { test_mode })` | Record who would be messaged without sending anything |
| `listTestRuns(id)` | Who test mode would have messaged |
| `disconnectAccount(id)` | Disconnect an account and delete its data |
| `listAutomations(id)` / `createAutomation(id, body)` | An account's automations |
| `getAutomation(id)` / `updateAutomation(id, changes)` / `deleteAutomation(id)` | One automation |
| `listRecentPosts(id)` | The 25 newest posts, to pick a `media_id` |
| `getPostStats(id)` / `getDailyStats(id)` | Comments, DMs, taps and link clicks |
| `listActivity(id, { only: "problems" })` / `retryDm(runId)` | What happened to each comment, and retrying failed DMs |
| `request(method, path, body?)` | Any route, for anything not listed |

The methods are made from the same list as the API docs and GooseDM's MCP server, so they always match the API.

## Other ways in

- **AI assistants:** connect `https://goosedm.com/mcp` to Claude, ChatGPT, Claude Code, Cursor or VS Code. See [goosedm.com/ai](https://goosedm.com/ai).
- **Python:** `pip install goosedm`.
- **Anything else:** the [OpenAPI file](https://goosedm.com/openapi.json).

MIT licence. GooseDM is a trading name of Sneakspot Ltd and isn't part of Meta or Instagram.
