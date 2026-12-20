// Put a "comment LINK, get the link" automation on your newest Instagram post.
// Run: GOOSEDM_API_KEY=gdm_... node newest-post.mjs https://yourshop.com/drop
import { GooseDM } from "goosedm";

const url = process.argv[2];
if (!url) throw new Error("Give the link to send, e.g. node newest-post.mjs https://yourshop.com/drop");

const goose = new GooseDM();
const [account] = (await goose.listAccounts()).data;
const [post] = (await goose.listRecentPosts(account.id)).data;

const automation = await goose.createAutomation(account.id, {
  name: `Newest post: ${post.caption.slice(0, 40) || post.id}`,
  keywords: "link",
  media_id: post.id,
  opening_text: "Hey {username}! Tap below and I'll send it over.",
  opening_button: "Send me the link",
  link_text: "Here you go",
  link_button: "Open the link",
  link_url: url,
});
console.log(`Done. Anyone who comments "link" on ${post.permalink} gets ${url}. Automation ${automation.id}`);
