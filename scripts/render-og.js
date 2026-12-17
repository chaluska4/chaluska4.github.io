const { chromium } = require('@playwright/test');

const cards = [
  ['assets/og-home.jpg', 'Colin Haluska', 'Corporate Finance & FP&A', 'Close Acceleration Pack V2'],
  ['assets/og-services.jpg', 'Colin Haluska', 'Web services', 'Sites for financial professionals'],
  ['assets/og-close.jpg', 'Close Acceleration Pack V2', 'Variance, scenarios, decisions', 'Interactive FP&A platform'],
  ['assets/og-vaccine.jpg', 'Vaccine dashboard', 'Data Lab, first place', 'Revenue after the 2022 peak'],
];

function card(title, line, cue) {
  return `<!DOCTYPE html><html><body style="margin:0;width:1200px;height:630px;background:#0b0e14;color:#f4f7fb;font-family:Georgia,serif;display:flex;align-items:center;">
    <div style="padding:72px;">
      <div style="font-family:ui-monospace,monospace;letter-spacing:.14em;color:#83b9ee;font-size:22px;">CH</div>
      <h1 style="font-size:72px;line-height:1.05;margin:24px 0 12px;font-weight:600;">${title}</h1>
      <p style="font-size:36px;margin:0;color:#e8eef7;">${line}</p>
      <p style="font-size:28px;margin-top:28px;color:#d7b15a;">${cue}</p>
    </div>
  </body></html>`;
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const [file, title, line, cue] of cards) {
    await page.setContent(card(title, line, cue));
    await page.screenshot({ path: file, type: 'jpeg', quality: 80 });
  }
  await browser.close();
})();
