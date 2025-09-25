const express = require("express");
const bodyParser = require("body-parser");
const dotenv = require("dotenv");
const path = require("path");
const { chromium } = require("playwright");

dotenv.config();

const app = express();
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public"))); // serve frontend

const email = process.env.UNSTOP_EMAIL;
const password = process.env.UNSTOP_PASSWORD;

if (!email || !password) {
  console.error("❌ Please set UNSTOP_EMAIL and UNSTOP_PASSWORD in your .env file");
  process.exit(1);
}

async function searchUnstopInternships(domain, workType) {
  const browser = await chromium.launch({ headless: false }); // set true to hide browser
  const page = await browser.newPage();

  try {
    console.log("🌐 Opening Unstop login...");
    await page.goto("https://unstop.com/auth/login", {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });

    // login
    await page.waitForSelector('input[type="email"]', { timeout: 20000 });
    await page.fill('input[type="email"]', email);
    await page.fill('input[type="password"]', password);
    await Promise.all([
      page.click('button[type="submit"]'),
      page.waitForNavigation({ waitUntil: "domcontentloaded", timeout: 60000 }),
    ]);
    console.log("✅ Logged in!");

    // internships page
    await page.goto("https://unstop.com/internships", {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });

    // apply work type filter
    if (workType.toLowerCase() === "remote") {
      try {
        await page.click("text=Remote");
        console.log("✅ Remote filter applied");
      } catch {
        console.log("⚠️ Remote filter not found");
      }
    } else {
      try {
        await page.click("text=On-Site");
        console.log("✅ On-Site filter applied");
      } catch {
        console.log("⚠️ On-Site filter not found");
      }
    }

    // apply domain filter
    if (domain) {
      try {
        await page.waitForSelector('input[placeholder*="Search"]', { timeout: 15000 });
        await page.fill('input[placeholder*="Search"]', domain);
        await page.keyboard.press("Enter");
        console.log(`🔎 Domain filter applied: ${domain}`);
      } catch {
        console.log("⚠️ Could not apply domain filter");
      }
    }

    // wait for results
    await page.waitForSelector(".opportunity-card_content__hP00k", { timeout: 20000 });

    // scrape internships
    const internships = await page.$$eval(
      ".opportunity-card_content__hP00k",
      (cards) =>
        cards.slice(0, 10).map((card) => ({
          title: card.querySelector("h3")?.innerText || "N/A",
          company: card.querySelector("h4")?.innerText || "N/A",
          link: card.querySelector("a")?.href || "#",
        }))
    );

    await browser.close();
    return internships;
  } catch (err) {
    console.error("❌ Automation failed:", err.message);
    await browser.close();
    return [];
  }
}

// API endpoint
app.post("/search", async (req, res) => {
  const { domain, workType } = req.body;
  if (!domain || !workType) {
    return res.status(400).json({ error: "Please provide both domain and workType" });
  }
  const results = await searchUnstopInternships(domain, workType);
  res.json(results);
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
