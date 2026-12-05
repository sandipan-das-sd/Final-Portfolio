// Reads tenant settings from environment variables or from downloaded BTP service keys.
import fs from 'node:fs';

function readServiceKey(value) {
  if (!value) return null;
  const text = value.trim().startsWith('{') ? value : fs.readFileSync(value, 'utf8');
  const key = JSON.parse(text);
  const o = key.oauth || key;
  return { url: o.url, tokenUrl: o.tokenurl, clientId: o.clientid, clientSecret: o.clientsecret };
}

function clean(url) {
  return url ? url.replace(/\/+$/, '') : url;
}

export function loadConfig(env = process.env) {
  // Design-time / monitoring access: Process Integration Runtime instance, plan "api".
  const apiKey = readServiceKey(env.CPI_API_SERVICE_KEY);
  const api = {
    url: clean(env.CPI_API_URL || apiKey?.url),
    tokenUrl: env.CPI_API_TOKEN_URL || apiKey?.tokenUrl,
    clientId: env.CPI_API_CLIENT_ID || apiKey?.clientId,
    clientSecret: env.CPI_API_CLIENT_SECRET || apiKey?.clientSecret,
  };

  // Runtime access for test calls: Process Integration Runtime instance, plan "integration-flow".
  const flowKey = readServiceKey(env.CPI_FLOW_SERVICE_KEY);
  const flow = {
    url: clean(env.CPI_FLOW_URL || flowKey?.url),
    tokenUrl: env.CPI_FLOW_TOKEN_URL || flowKey?.tokenUrl,
    clientId: env.CPI_FLOW_CLIENT_ID || flowKey?.clientId,
    clientSecret: env.CPI_FLOW_CLIENT_SECRET || flowKey?.clientSecret,
  };

  const missing = Object.entries(api).filter(([, v]) => !v).map(([k]) => k);
  return {
    api,
    flow: Object.values(flow).every(Boolean) ? flow : null,
    apiMissing: missing,
    defaultPackage: env.CPI_DEFAULT_PACKAGE || '',
    deployTimeoutMs: Number(env.CPI_DEPLOY_TIMEOUT_MS || 180000),
  };
}
