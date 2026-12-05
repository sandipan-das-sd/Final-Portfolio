// Minimal in-memory imitation of the SAP Cloud Integration OData API, used by the tests.
import http from 'node:http';
import JSZip from 'jszip';

export function startMockCpi() {
  const state = { packages: new Map(), iflows: new Map(), runtime: new Map(), uploads: [], requests: [] };
  const CSRF = 'csrf-123';

  const send = (res, status, body, headers = {}) => {
    const isBuf = Buffer.isBuffer(body);
    res.writeHead(status, { 'Content-Type': isBuf ? 'application/zip' : 'application/json', ...headers });
    res.end(isBuf ? body : body === undefined ? '' : typeof body === 'string' ? body : JSON.stringify(body));
  };

  const server = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const raw = Buffer.concat(chunks).toString();
    const url = new URL(req.url, 'http://x');
    const p = decodeURIComponent(url.pathname);
    state.requests.push(`${req.method} ${p}`);

    if (p === '/oauth/token') return send(res, 200, { access_token: 'tok', expires_in: 3600 });
    if (req.headers.authorization !== 'Bearer tok') return send(res, 401, { error: 'no token' });

    // Runtime endpoint for test calls
    if (p.startsWith('/http/')) return send(res, 200, { echoed: raw, path: p }, { sap_messageprocessinglogid: 'MSG-1' });

    if (!p.startsWith('/api/v1')) return send(res, 404, {});
    const api = p.slice('/api/v1'.length);

    if (req.method === 'GET' && req.headers['x-csrf-token'] === 'Fetch') {
      return send(res, 200, {}, { 'x-csrf-token': CSRF, 'set-cookie': 'JSESSIONID=abc; Path=/' });
    }
    if (!['GET', 'HEAD'].includes(req.method)) {
      if (req.headers['x-csrf-token'] !== CSRF || !String(req.headers.cookie || '').includes('JSESSIONID=abc')) {
        return send(res, 403, 'CSRF token validation failed', { 'x-csrf-token': 'Required' });
      }
    }
    const body = raw ? JSON.parse(raw) : {};
    let m;

    if (api === '/IntegrationPackages' && req.method === 'GET') {
      return send(res, 200, { d: { results: [...state.packages.values()] } });
    }
    if (api === '/IntegrationPackages' && req.method === 'POST') {
      state.packages.set(body.Id, body);
      return send(res, 201, { d: body });
    }
    if ((m = /^\/IntegrationPackages\('(.+)'\)$/.exec(api))) {
      return state.packages.has(m[1]) ? send(res, 200, { d: state.packages.get(m[1]) }) : send(res, 404, { error: { message: { value: 'not found' } } });
    }
    if ((m = /^\/IntegrationPackages\('(.+)'\)\/IntegrationDesigntimeArtifacts$/.exec(api))) {
      return send(res, 200, { d: { results: [...state.iflows.values()].filter((f) => f.PackageId === m[1]).map(({ zip, ...f }) => f) } });
    }
    if (api === '/IntegrationDesigntimeArtifacts' && req.method === 'POST') {
      if (state.iflows.has(body.Id)) return send(res, 500, { error: { message: { value: 'already exists' } } });
      if (!state.packages.has(body.PackageId)) return send(res, 400, { error: { message: { value: 'package missing' } } });
      const zip = Buffer.from(body.ArtifactContent, 'base64');
      await JSZip.loadAsync(zip); // must be a valid zip
      state.uploads.push({ id: body.Id, zip });
      state.iflows.set(body.Id, { Id: body.Id, Name: body.Name, PackageId: body.PackageId, Version: '1.0.0', zip });
      return send(res, 201, { d: { Id: body.Id, Name: body.Name } });
    }
    if ((m = /^\/IntegrationDesigntimeArtifacts\(Id='(.+)',Version='active'\)(\/\$value)?$/.exec(api))) {
      const f = state.iflows.get(m[1]);
      if (!f) return send(res, 404, { error: { message: { value: 'not found' } } });
      if (m[2]) return send(res, 200, f.zip);
      if (req.method === 'GET') {
        const { zip, ...meta } = f;
        return send(res, 200, { d: meta });
      }
      if (req.method === 'PUT') {
        f.zip = Buffer.from(body.ArtifactContent, 'base64');
        state.uploads.push({ id: f.Id, zip: f.zip });
        return send(res, 202, '');
      }
      if (req.method === 'DELETE') {
        state.iflows.delete(m[1]);
        return send(res, 202, '');
      }
    }
    if (api === '/DeployIntegrationDesigntimeArtifact' && req.method === 'POST') {
      const id = /'(.+)'/.exec(url.searchParams.get('Id'))[1];
      if (!state.iflows.has(id)) return send(res, 404, { error: { message: { value: 'not found' } } });
      state.runtime.set(id, { Id: id, Version: '1.0.0', Status: id.includes('broken') ? 'ERROR' : 'STARTED' });
      return send(res, 202, 'task-42', { 'Content-Type': 'text/plain' });
    }
    if ((m = /^\/IntegrationRuntimeArtifacts\('(.+)'\)(\/ErrorInformation\/\$value)?$/.exec(api))) {
      const r = state.runtime.get(m[1]);
      if (!r) return send(res, 404, {});
      if (m[2]) return send(res, 200, { message: { message: 'Validation of the artifact failed: missing credential' } });
      if (req.method === 'DELETE') {
        state.runtime.delete(m[1]);
        return send(res, 202, '');
      }
      return send(res, 200, { d: r });
    }
    if (api === '/ServiceEndpoints') {
      return send(res, 200, {
        d: { results: [...state.runtime.keys()].map((id) => ({ Name: id, Id: `${id}$endpoint`, Protocol: 'REST', EntryPoints: { results: [{ Url: `http://rt/http/${id}` }] } })) },
      });
    }
    if (api === '/MessageProcessingLogs') {
      return send(res, 200, { d: { results: [{ MessageGuid: 'G1', IntegrationFlowName: 'Order_Sync', Status: 'FAILED', LogStart: '/Date(1700000000000)/', LogEnd: '/Date(1700000001000)/' }] } });
    }
    if (api === "/MessageProcessingLogs('G1')/ErrorInformation/Value") {
      return send(res, 200, 'java.net.UnknownHostException: targetaddr', { 'Content-Type': 'text/plain' });
    }
    send(res, 404, { error: { message: { value: `no mock for ${req.method} ${api}` } } });
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const url = `http://127.0.0.1:${server.address().port}`;
      resolve({ url, state, close: () => new Promise((r) => server.close(r)) });
    });
  });
}
