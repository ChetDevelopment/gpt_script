const SESSION_URL = 'https://chatgpt.com/api/auth/session';
const CHECKOUT_URL = 'https://chatgpt.com/backend-api/payments/checkout';

const DEFAULTS = {
  planName: 'chatgptplusplan',
  promoId: 'plus-1-month-free',
  country: 'IN',
  currency: 'INR',
  cancelUrl: 'https://chatgpt.com/'
};

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== 'CREATE_CHECKOUT') {
    return false;
  }

  createCheckout(message.options)
    .then((result) => sendResponse({ ok: true, ...result }))
    .catch((error) => sendResponse({ ok: false, error: error.message }));

  return true;
});

async function createCheckout(options = {}) {
  const settings = normalizeOptions(options);
  const session = await requestJson(SESSION_URL, {
    method: 'GET',
    credentials: 'include',
    headers: {
      Accept: 'application/json'
    }
  });

  if (!session?.accessToken) {
    throw new Error('No ChatGPT login session found. Please log in to chatgpt.com in Chrome and try again.');
  }

  const checkoutBody = {
    plan_name: settings.planName,
    billing_details: {
      country: settings.country,
      currency: settings.currency
    },
    checkout_ui_mode: 'hosted',
    cancel_url: settings.cancelUrl
  };

  if (settings.promoId) {
    checkoutBody.promo_campaign = {
      promo_campaign_id: settings.promoId,
      is_coupon_from_query_param: false
    };
  }

  const checkout = await requestJson(CHECKOUT_URL, {
    method: 'POST',
    credentials: 'include',
    headers: {
      Authorization: `Bearer ${session.accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(checkoutBody)
  });

  if (!checkout?.url) {
    throw new Error('ChatGPT did not return a checkout URL.');
  }

  return { url: checkout.url };
}

async function requestJson(url, options) {
  const response = await fetch(url, {
    cache: 'no-store',
    ...options
  });
  const text = await response.text();
  const data = parseJson(text);

  if (!response.ok) {
    const message = data?.error || data?.detail || data?.message || text || `HTTP ${response.status}`;
    throw new Error(limitMessage(message));
  }

  return data;
}

function normalizeOptions(options) {
  return {
    planName: clean(options.planName) || DEFAULTS.planName,
    promoId: clean(options.promoId),
    country: (clean(options.country) || DEFAULTS.country).toUpperCase(),
    currency: (clean(options.currency) || DEFAULTS.currency).toUpperCase(),
    cancelUrl: clean(options.cancelUrl) || DEFAULTS.cancelUrl
  };
}

function clean(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function parseJson(text) {
  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

function limitMessage(message) {
  return String(message).replace(/\s+/g, ' ').slice(0, 300);
}
