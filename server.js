const express = require("express");
const bodyParser = require("body-parser");
const path = require("path");
const { chromium } = require("playwright");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public")));

const PORT = process.env.PORT || 5000;

// Endpoint to open Unstop browser with filters and highlights
app.post("/open", async (req, res) => {
  const { email, password, domain, workType, location, type } = req.body;

  if (!email || !password) return res.status(400).json({ error: "Email & password required" });

  try {
    const browser = await chromium.launch({ headless: false });
    const context = await browser.newContext();
    const page = await context.newPage();

    // Login
    await page.goto("https://unstop.com/auth/login", { waitUntil: "domcontentloaded" });
    await page.fill('input[type="email"]', email);
    await page.fill('input[type="password"]', password);
    await Promise.all([
      page.click('button[type="submit"]'),
      page.waitForNavigation({ waitUntil: "domcontentloaded" }).catch(() => {})
    ]);

    // Navigate to selected type: internships or jobs
    if (type === "jobs") await page.goto("https://unstop.com/jobs", { waitUntil: "domcontentloaded" });
    else await page.goto("https://unstop.com/internships", { waitUntil: "domcontentloaded" });

    // Apply work type filter
    if(workType?.toLowerCase() === "remote") await page.click("text=Remote").catch(()=>{});
    else if(workType?.toLowerCase().includes("onsite")) await page.click("text=On-Site").catch(()=>{});

    // Apply domain filter
    if(domain) {
      await page.fill('input[placeholder*="Search"]', domain);
      await page.keyboard.press("Enter").catch(()=>{});
    }

    // Apply location filter
    if(location) {
      try {
        await page.fill('input[placeholder*="Location"]', location);
        await page.keyboard.press("Enter").catch(()=>{});
      } catch {}
    }

    // Highlight top opportunities (top 5)
    await page.waitForSelector(".opportunity-card_content__hP00k", { timeout: 20000 }).catch(()=>{});
    await page.$$eval(".opportunity-card_content__hP00k", cards => {
      cards.slice(0,5).forEach(card => card.style.border="3px solid #ff5722");
    });

    // Respond to frontend
    res.json({ message: `Browser opened! Top ${type} highlighted. Complete 2FA if required.` });

    console.log(`Browser launched for user. Type: ${type}, Domain: ${domain}, Location: ${location}`);
  } catch(err) {
    console.error("Error in automation:", err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, ()=>console.log(`Server running at http://localhost:${PORT}`));
