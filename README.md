# ChatGPT Stripe Pay Link Extension

A Chrome extension that creates a Stripe checkout link from your signed-in ChatGPT session in the browser.

## Installation

1. Open `chrome://extensions` in Chrome.
2. Enable `Developer mode` (toggle in the top-right corner).
3. Click `Load unpacked`.
4. Select the `extension` folder from this repository.

## Usage

1. Log in to `https://chatgpt.com` in Chrome.
2. Click the extension icon in the toolbar.
3. Review the current configuration (Plan, Country, Currency, Promo).
4. Click `Generate Link`, then `Copy` or `Open` the checkout URL.

## Privacy & Security

The extension does **not** store `accessToken` or `sessionToken`. These values are only used within the background request to ChatGPT's API and are never saved to disk or sent to third-party servers.

## Credits

**UsagiAutoX**
