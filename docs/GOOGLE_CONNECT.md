# Connect Google — beginner guide

Price Hunter does **not** connect to your Google account. There is no Google password, OAuth consent, account access, tracking or automatic buying. “Connect Google” means connecting the app to **Google Search, Google Shopping and Google Lens** with links, a bookmarklet, a Chrome search shortcut and an optional extension.

Open the deployed HTTPS app and use the **Connect Google in 1 click** panel at the top. It detects your app address and shows a local 0/6 → 6/6 setup status in that browser.

## 1. Test Google

1. Type the product in Price Hunter.
2. Click **Google Shopping**, **Google Web** or **Google Lens**.
3. Google opens in a new tab with the product already filled in.
4. Return to Price Hunter and add the best offers to the comparator.

Signing in to Google is optional for search. Never enter a Google password into Price Hunter.

## 2. Bookmarklet — drag one button

1. Show the bookmarks bar: `Ctrl + Shift + B` on Windows/ChromeOS, `Cmd + Shift + B` on Mac.
2. Drag **Drag: Hunt cheaper** from the setup panel into the bookmarks bar.
3. On a product page, select the product name.
4. Click the bookmark. Price Hunter opens with the name and page URL.

If dragging is difficult, click **Copy bookmarklet**, create a bookmark manually, and paste the copied code as its URL.

## 3. Chrome keyword — type `cheap`

1. Chrome → **Settings** → **Search engine** → **Manage search engines and site search**.
2. Under site search, click **Add**.
3. Name: `Price Hunter`
4. Shortcut: `cheap`
5. URL: copy the generated address from the setup panel. It looks like `https://YOUR-APP/?source=keyword&q=%s`.
6. Save.
7. In the Chrome address bar, type `cheap`, press Space or Tab, type the product, then Enter.

Example: `cheap portable neck fan`.

## 4. Chrome / Edge extension — right-click

1. Deploy the app with GitHub Pages and open its HTTPS address.
2. Download the repository ZIP from GitHub and unzip it.
3. Chrome: open `chrome://extensions`. Edge: open `edge://extensions`.
4. Turn on **Developer mode**.
5. Click **Load unpacked** and select the repository's `extension/` folder.
6. Click the Price Hunter extension icon.
7. Click **Use current tab as app**, then **Save & test**.
8. Select product text on any page, right-click, and choose **Hunt cheaper**.

Full extension notes: [`extension/README.md`](../extension/README.md).

## 5. Install as an app (PWA)

- Chrome/Edge desktop or Android: open the HTTPS app and click **Install app**, or use the install icon in the address bar.
- iPhone/iPad Safari: **Share → Add to Home Screen**.
- After installation, supported devices can share product text/links to Price Hunter through the system share sheet.

## 6. Paste or share a product

Paste a product title, Google result, TikTok caption or product URL into step 6 of the setup panel, then click **Import & hunt**. Extraction happens locally in your browser.

The app also accepts links like:

```text
https://YOUR-APP/?q=portable%20neck%20fan
https://YOUR-APP/?title=Portable%20neck%20fan&url=https%3A%2F%2Fexample.com%2Fproduct
https://YOUR-APP/?source=keyword&q=neck%20fan
```

## Troubleshooting

- **Bookmarklet does nothing:** use the deployed HTTPS address, not `file://`. Some sites block bookmarklets; copy the title into step 6 instead.
- **`cheap` performs a normal Google search:** shortcut must be exactly `cheap`; after typing it, press Space or Tab before the product.
- **Extension opens a placeholder:** open its popup and replace `your-name.github.io` with your real deployed address.
- **No right-click menu:** reload the extension, then reload the product tab.
- **Install button does nothing:** open the HTTPS app in Chrome/Edge, or use Safari's Add to Home Screen on iPhone.
- **Setup status reset:** it is local browser storage, not a Google account status. Clearing site data resets it.

## Privacy

The setup status, offers and settings stay in local browser storage. Product names are sent only to a search/store site when you click its link. The optional extension sends the selected text/page URL only to your configured Price Hunter address when you invoke it.
