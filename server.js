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

// Simple endpoint: launches a visible browser for the user with filters
app.post("/open", async (req, res) => {
  const { email, password, domain, workType, location } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  (async () => {
    const browser = await chromium.launch({ headless: false }); // visible browser
    const context = await browser.newContext();
    const page = await context.newPage();

    try {
      // 1) Go to login page
      await page.goto("https://unstop.com/auth/login", { waitUntil: "domcontentloaded" });
      await page.fill('input[type="email"]', email);
      await page.fill('input[type="password"]', password);

      // Submit login
      await Promise.all([
        page.click('button[type="submit"]'),
        page.waitForNavigation({ waitUntil: "domcontentloaded" }).catch(() => {}),
      ]);

      // 2) Navigate to internships
      await page.goto("https://unstop.com/internships", { waitUntil: "domcontentloaded" });

      // 3) Apply work type filter
      if (workType?.toLowerCase() === "remote") {
        await page.click("text=Remote").catch(() => {});
      } else if (workType?.toLowerCase().includes("onsite")) {
        await page.click("text=On-Site").catch(() => {});
      }

      // 4) Apply domain filter
      if (domain && domain.trim() !== "") {
        await page.fill('input[placeholder*="Search"]', domain);
        await page.keyboard.press("Enter").catch(() => {});
      }

      // 5) Apply location filter
      if (location && location.trim() !== "") {
        // Try to click location filter input (may vary by site layout)
        try {
          await page.fill('input[placeholder*="Location"]', location);
          await page.keyboard.press("Enter");
        } catch {
          console.log("Location filter input not found; user can filter manually");
        }
      }

      // 6) Done: leave browser open for user interaction
      console.log("Browser opened for user. Filters applied: ", { domain, workType, location });
    } catch (err) {
      console.error("Error during automation:", err);
      try { await browser.close(); } catch {}
    }
  })();

  res.json({ message: "Browser opened. Complete 2FA if required, and interact with Unstop." });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
