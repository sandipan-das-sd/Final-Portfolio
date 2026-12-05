// Client for the SAP Cloud Integration OData API (/api/v1) plus runtime test calls.

export class CpiError extends Error {
  constructor(message, status, body) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;

class TokenSource {
  constructor({ tokenUrl, clientId, clientSecret }, fetchImpl) {
    this.cfg = { tokenUrl, clientId, clientSecret };
    this.fetch = fetchImpl;
    this.token = null;
    this.expires = 0;
  }

  async get() {
    if (this.token && Date.now() < this.expires - 60_000) return this.token;
    const { tokenUrl, clientId, clientSecret } = this.cfg;
    const url = tokenUrl.includes('/oauth/token') ? tokenUrl : `${tokenUrl.replace(/\/+$/, '')}/oauth/token`;
    const res = await this.fetch(url, {
      method: 'POST',
      headers: {
        Authorization: 'Basic ' + Buffer.from(`${clientId}:${clientSecret}`).toString('base64'),
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body: 'grant_type=client_credentials',
    });
    const text = await res.text();
    if (!res.ok) throw new CpiError(`Token request failed (HTTP ${res.status})`, res.status, text.slice(0, 500));
    const data = JSON.parse(text);
    this.token = data.access_token;
    this.expires = Date.now() + (data.expires_in || 3600) * 1000;
    return this.token;
  }
}

export class CpiClient {
  constructor(config, fetchImpl = globalThis.fetch) {
    this.config = config;
    this.fetch = fetchImpl;
    this.apiTokens = new TokenSource(config.api, fetchImpl);
    this.flowTokens = config.flow ? new TokenSource(config.flow, fetchImpl) : null;
    this.csrf = null; // { token, cookie }
  }

  get base() {
    return `${this.config.api.url}/api/v1`;
  }

  async fetchCsrf() {
    const res = await this.fetch(`${this.base}/`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${await this.apiTokens.get()}`, 'X-CSRF-Token': 'Fetch', Accept: 'application/json' },
    });
    await res.arrayBuffer();
    const token = res.headers.get('x-csrf-token');
    const cookies = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [];
    const cookie = cookies.map((c) => c.split(';')[0]).join('; ');
    this.csrf = token ? { token, cookie } : null;
    return this.csrf;
  }

  // Low-level request. Write requests get a CSRF token; one retry if the token expired.
  async request(method, path, { body, json, accept = 'application/json', raw = false, retry = true } = {}) {
    const isWrite = !['GET', 'HEAD'].includes(method);
    const headers = { Authorization: `Bearer ${await this.apiTokens.get()}`, Accept: accept };
    if (isWrite) {
      const csrf = this.csrf || (await this.fetchCsrf());
      if (csrf) {
        headers['X-CSRF-Token'] = csrf.token;
        if (csrf.cookie) headers.Cookie = csrf.cookie;
      }
    }
    let payload = body;
    if (json !== undefined) {
      headers['Content-Type'] = 'application/json';
      payload = JSON.stringify(json);
    }
    const url = path.startsWith('http') ? path : `${this.base}${path}`;
    const res = await this.fetch(url, { method, headers, body: payload });

    if (isWrite && res.status === 403 && retry && /required/i.test(res.headers.get('x-csrf-token') || '')) {
      this.csrf = null;
      return this.request(method, path, { body, json, accept, raw, retry: false });
    }
    if (raw) return res;
    const text = await res.text();
    if (!res.ok) {
      throw new CpiError(`${method} ${path} failed with HTTP ${res.status}: ${extractMessage(text)}`, res.status, text.slice(0, 2000));
    }
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }

  // ---------- Packages ----------
  async listPackages() {
    const data = await this.request('GET', '/IntegrationPackages');
    return results(data).map((p) => ({ id: p.Id, name: p.Name, version: p.Version, shortText: p.ShortText, mode: p.Mode }));
  }

  async createPackage({ id, name, shortText = '', description = '' }) {
    const data = await this.request('POST', '/IntegrationPackages', {
      json: { Id: id, Name: name || id, ShortText: shortText || name || id, Description: description, Version: '1.0.0' },
    });
    return entity(data);
  }

  async packageExists(id) {
    try {
      await this.request('GET', `/IntegrationPackages(${q(id)})`);
      return true;
    } catch (e) {
      if (e.status === 404) return false;
      throw e;
    }
  }

  // ---------- Design-time iFlows ----------
  async listIflows(packageId) {
    const data = await this.request('GET', `/IntegrationPackages(${q(packageId)})/IntegrationDesigntimeArtifacts`);
    return results(data).map((a) => ({ id: a.Id, name: a.Name, version: a.Version, description: a.Description }));
  }

  async getIflow(id, version = 'active') {
    try {
      const data = await this.request('GET', `/IntegrationDesigntimeArtifacts(Id=${q(id)},Version=${q(version)})`);
      const a = entity(data);
      return { id: a.Id, name: a.Name, version: a.Version, packageId: a.PackageId, description: a.Description };
    } catch (e) {
      if (e.status === 404) return null;
      throw e;
    }
  }

  async createIflow({ id, name, packageId, zip }) {
    const json = { Name: name || id, Id: id, PackageId: packageId };
    if (zip) json.ArtifactContent = Buffer.from(zip).toString('base64');
    return entity(await this.request('POST', '/IntegrationDesigntimeArtifacts', { json }));
  }

  async updateIflow({ id, name, zip, version = 'active' }) {
    return this.request('PUT', `/IntegrationDesigntimeArtifacts(Id=${q(id)},Version=${q(version)})`, {
      json: { Name: name || id, ArtifactContent: Buffer.from(zip).toString('base64') },
    });
  }

  async downloadIflow(id, version = 'active') {
    const res = await this.request('GET', `/IntegrationDesigntimeArtifacts(Id=${q(id)},Version=${q(version)})/$value`, {
      raw: true,
      accept: 'application/zip, application/octet-stream',
    });
    const buf = Buffer.from(await res.arrayBuffer());
    if (!res.ok) throw new CpiError(`Download of ${id} failed with HTTP ${res.status}: ${extractMessage(buf.toString())}`, res.status);
    return buf;
  }

  async deleteIflow(id, version = 'active') {
    await this.request('DELETE', `/IntegrationDesigntimeArtifacts(Id=${q(id)},Version=${q(version)})`);
  }

  async getConfigurations(id) {
    const data = await this.request('GET', `/IntegrationDesigntimeArtifacts(Id=${q(id)},Version='active')/Configurations`);
    return results(data).map((c) => ({ key: c.ParameterKey, value: c.ParameterValue, type: c.DataType }));
  }

  async setConfiguration(id, key, value, dataType = 'xsd:string') {
    await this.request('PUT', `/IntegrationDesigntimeArtifacts(Id=${q(id)},Version='active')/$links/Configurations(${q(key)})`, {
      json: { ParameterValue: value, DataType: dataType },
    });
  }

  // ---------- Deployment / runtime ----------
  async deploy(id, version = 'active') {
    const res = await this.request('POST', `/DeployIntegrationDesigntimeArtifact?Id=${q(id)}&Version=${q(version)}`, { raw: true });
    const text = await res.text();
    if (res.status !== 202 && !res.ok) {
      throw new CpiError(`Deploy of ${id} failed with HTTP ${res.status}: ${extractMessage(text)}`, res.status, text);
    }
    return text.trim(); // task id
  }

  async undeploy(id) {
    await this.request('DELETE', `/IntegrationRuntimeArtifacts(${q(id)})`);
  }

  async runtimeStatus(id) {
    try {
      const a = entity(await this.request('GET', `/IntegrationRuntimeArtifacts(${q(id)})`));
      const out = { id: a.Id, version: a.Version, status: a.Status, deployedOn: a.DeployedOn, deployedBy: a.DeployedBy };
      if (a.Status === 'ERROR') out.error = await this.runtimeError(id);
      return out;
    } catch (e) {
      if (e.status === 404) return { id, status: 'NOT_DEPLOYED' };
      throw e;
    }
  }

  async runtimeError(id) {
    try {
      const res = await this.request('GET', `/IntegrationRuntimeArtifacts(${q(id)})/ErrorInformation/$value`, { raw: true });
      const text = await res.text();
      try {
        const j = JSON.parse(text);
        return j.message?.message || j.message || JSON.stringify(j).slice(0, 2000);
      } catch {
        return text.slice(0, 2000);
      }
    } catch (e) {
      return `Could not read error details: ${e.message}`;
    }
  }

  async waitForDeploy(id, timeoutMs = this.config.deployTimeoutMs, intervalMs = 4000) {
    const end = Date.now() + timeoutMs;
    let last;
    while (Date.now() < end) {
      last = await this.runtimeStatus(id);
      if (last.status === 'STARTED' || last.status === 'ERROR') return last;
      await new Promise((r) => setTimeout(r, intervalMs));
    }
    return { ...last, timedOut: true };
  }

  async endpoints(id) {
    const data = await this.request('GET', '/ServiceEndpoints?$expand=EntryPoints');
    return results(data)
      .filter((e) => !id || e.Name === id || (e.Id || '').startsWith(id))
      .map((e) => ({
        name: e.Name,
        protocol: e.Protocol,
        urls: results(e.EntryPoints).map((p) => p.Url),
      }));
  }

  async messageLogs({ iflowId, top = 10, status } = {}) {
    const filters = [];
    if (iflowId) filters.push(`IntegrationFlowName eq ${q(iflowId)}`);
    if (status) filters.push(`Status eq ${q(status)}`);
    const params = new URLSearchParams({ $orderby: 'LogEnd desc', $top: String(top) });
    if (filters.length) params.set('$filter', filters.join(' and '));
    const data = await this.request('GET', `/MessageProcessingLogs?${params.toString().replace(/\+/g, '%20')}`);
    return results(data).map((m) => ({
      messageGuid: m.MessageGuid,
      iflow: m.IntegrationFlowName,
      status: m.Status,
      start: odataDate(m.LogStart),
      end: odataDate(m.LogEnd),
      correlationId: m.CorrelationId,
    }));
  }

  async messageError(guid) {
    try {
      const res = await this.request('GET', `/MessageProcessingLogs(${q(guid)})/ErrorInformation/Value`, { raw: true, accept: 'text/plain' });
      if (!res.ok) return null;
      return (await res.text()).slice(0, 3000);
    } catch {
      return null;
    }
  }

  // Calls a deployed HTTPS/SOAP endpoint with the integration-flow key (role ESBMessaging.send).
  async testCall({ path, url, method = 'POST', body = '', contentType = 'application/json', headers = {} }) {
    if (!this.flowTokens) {
      throw new Error('Test calls need the integration-flow service key (CPI_FLOW_SERVICE_KEY or CPI_FLOW_* variables).');
    }
    const target = url || `${this.config.flow.url}${path.startsWith('/') ? '' : '/'}${path}`;
    const res = await this.fetch(target, {
      method,
      headers: { Authorization: `Bearer ${await this.flowTokens.get()}`, 'Content-Type': contentType, ...headers },
      body: ['GET', 'HEAD'].includes(method) ? undefined : body,
    });
    const text = await res.text();
    return {
      url: target,
      status: res.status,
      messageId: res.headers.get('sap_messageprocessinglogid') || undefined,
      contentType: res.headers.get('content-type') || undefined,
      body: text.length > 4000 ? text.slice(0, 4000) + '…(truncated)' : text,
    };
  }
}

function results(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (data.d?.results) return data.d.results;
  if (data.results) return data.results;
  if (data.value) return data.value;
  return [];
}

function entity(data) {
  return data?.d || data || {};
}

function odataDate(v) {
  const m = /Date\((\d+)/.exec(v || '');
  return m ? new Date(Number(m[1])).toISOString() : v;
}

function extractMessage(text) {
  try {
    const j = JSON.parse(text);
    return j.error?.message?.value || j.error?.message || j.message || text.slice(0, 500);
  } catch {
    const m = /<message[^>]*>([^<]+)<\/message>/i.exec(text || '');
    return m ? m[1] : String(text || '').slice(0, 500);
  }
}
