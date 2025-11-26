import express from "express";
import fetch from "node-fetch";
import cheerio from "cheerio";
import cors from "cors";

const app = express();
app.use(cors());

const SAFEX_URL = "https://www.grainsa.co.za/pages/industry-reports/safex-feeds";

app.get("/safex", async (req, res) => {
  try {
    const response = await fetch(SAFEX_URL, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0 Safari/537.36"
      }
    });

    const html = await response.text();
    const $ = cheerio.load(html);

    // Find table rows containing White Maize data
    let price = null;

    $("table tr").each((i, row) => {
      const cells = $(row).find("td");
      const text = $(row).text().toLowerCase();

      if (
        text.includes("white") ||
        text.includes("wm1") ||
        text.includes("white maize")
      ) {
        // Pick the first numeric price in the row
        cells.each((i, c) => {
          const val = $(c).text().replace(/[^0-9.]/g, "");
          if (val && !price) price = parseFloat(val);
        });
      }
    });

    if (!price) {
      return res.status(500).json({ error: "Could not parse SAFEX price" });
    }

    res.json({ safex_price: price });
  } catch (err) {
    res.status(500).json({ error: "Server fetch failed", details: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("SAFEX API running on port " + PORT));
