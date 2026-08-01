// Pulls Instagram post data via Apify's instagram-scraper actor and ranks by views.
// Usage:
//   node scripts/fetch_data.js --test   (Dalia's account only, capped at 200 posts, writes scripts/test_output.json)
//   node scripts/fetch_data.js          (full pull: Dalia's full history + all competitors, writes dashboard/data.json)

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");

function loadEnv() {
  const envPath = path.join(ROOT, ".env");
  const env = {};
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    env[trimmed.slice(0, eq)] = trimmed.slice(eq + 1);
  }
  return env;
}

const MY_HANDLE = "DaliaLWoods";
const COMPETITORS = [
  "cheifsbs",
  "tahjthecreditcoach",
  "amob_gocrazy",
  "kendracathey_",
  "rileyelevates",
  "sashayvonne",
  "_smittythegoat_",
  "haitian_ceo",
  "dubwashington",
  "runway_billionaire",
  "mr.phenomenalpower",
  "kidxmarkie",
  "trishonna",
  "dariusbenders",
];

async function scrapeHandle(token, handle, resultsLimit) {
  const url = `https://api.apify.com/v2/acts/apify~instagram-scraper/run-sync-get-dataset-items?token=${token}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      directUrls: [`https://www.instagram.com/${handle}/`],
      resultsType: "posts",
      resultsLimit,
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Apify request failed for @${handle}: ${res.status} ${text.slice(0, 500)}`);
  }
  return res.json();
}

function postViews(post) {
  return post.videoPlayCount ?? post.videoViewCount ?? post.viewsCount ?? 0;
}

function rankPosts(posts) {
  return [...posts].sort((a, b) => postViews(b) - postViews(a));
}

function summarizePost(post) {
  return {
    url: post.url,
    caption: (post.caption || "").slice(0, 200),
    type: post.type,
    timestamp: post.timestamp,
    views: postViews(post),
    likes: post.likesCount ?? 0,
    comments: post.commentsCount ?? 0,
  };
}

async function main() {
  const isTest = process.argv.includes("--test");
  const env = loadEnv();
  const token = env.APIFY_API_TOKEN;
  if (!token) {
    throw new Error("APIFY_API_TOKEN missing from .env");
  }

  console.log(isTest ? "Running TEST pull (Dalia's account only, capped)..." : "Running FULL pull...");

  const myLimit = isTest ? 200 : 1000;
  console.log(`Fetching @${MY_HANDLE} (limit ${myLimit})...`);
  const myPosts = await scrapeHandle(token, MY_HANDLE, myLimit);
  console.log(`Got ${myPosts.length} posts for @${MY_HANDLE}.`);

  const myRanked = rankPosts(myPosts);
  const followerCount = myPosts.find((p) => p.ownerFollowersCount != null)?.ownerFollowersCount ?? null;

  const result = {
    generatedAt: new Date().toISOString(),
    me: {
      handle: MY_HANDLE,
      followerCount,
      postCount: myPosts.length,
      totalViews: myPosts.reduce((sum, p) => sum + postViews(p), 0),
      topPosts: myRanked.slice(0, 10).map(summarizePost),
    },
    competitors: [],
  };

  if (!isTest) {
    for (const handle of COMPETITORS) {
      console.log(`Fetching @${handle} (limit 50)...`);
      try {
        const posts = await scrapeHandle(token, handle, 50);
        const ranked = rankPosts(posts);
        result.competitors.push({
          handle,
          postCount: posts.length,
          topPosts: ranked.slice(0, 5).map(summarizePost),
        });
        console.log(`Got ${posts.length} posts for @${handle}.`);
      } catch (err) {
        console.error(`Skipping @${handle}: ${err.message}`);
        result.competitors.push({ handle, error: err.message });
      }
    }
  }

  const outPath = isTest
    ? path.join(ROOT, "scripts", "test_output.json")
    : path.join(ROOT, "dashboard", "data.json");
  fs.writeFileSync(outPath, JSON.stringify(result, null, 2));
  console.log(`Saved to ${path.relative(ROOT, outPath)}`);

  console.log("\n--- Summary ---");
  console.log(`Follower count: ${followerCount}`);
  console.log(`Posts pulled: ${myPosts.length}`);
  console.log(`Top post: ${myRanked[0]?.url} (${postViews(myRanked[0])} views)`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
