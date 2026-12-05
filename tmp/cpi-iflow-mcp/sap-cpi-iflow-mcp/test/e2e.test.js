import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { XMLParser, XMLValidator } from 'fast-xml-parser';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { startMockCpi } from './mock-cpi.js';
import { zipToFiles } from '../src/iflow/generator.js';

let mock, proc, client;
const PORT = 18788;
const TOKEN = 'test-secret';

const call = async (name, args = {}) => {
  const r = await client.callTool({ name, arguments: args });
  const text = r.content[0].text;
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return { isError: !!r.isError, data, text };
};

before(async () => {
  mock = await startMockCpi();
  proc = spawn(process.execPath, ['src/index.js'], {
    env: {
      ...process.env,
      PORT: String(PORT),
      MCP_AUTH_TOKEN: TOKEN,
      CPI_API_URL: mock.url,
      CPI_API_TOKEN_URL: `${mock.url}/oauth/token`,
      CPI_API_CLIENT_ID: 'id',
      CPI_API_CLIENT_SECRET: 'secret',
      CPI_FLOW_URL: mock.url,
      CPI_FLOW_TOKEN_URL: mock.url,
      CPI_FLOW_CLIENT_ID: 'id2',
      CPI_FLOW_CLIENT_SECRET: 'secret2',
      CPI_DEPLOY_TIMEOUT_MS: '5000',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  await new Promise((resolve, reject) => {
    proc.stdout.on('data', (d) => d.toString().includes('listening') && resolve());
    proc.on('exit', (c) => reject(new Error('server exited ' + c)));
  });
  client = new Client({ name: 'test', version: '1.0.0' });
  // token in the path, the way a ChatGPT "No authentication" connector would call it
  await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${PORT}/mcp/${TOKEN}`)));
});

after(async () => {
  await client?.close();
  proc?.kill();
  await mock?.close();
});

test('rejects calls without the token', async () => {
  const res = await fetch(`http://127.0.0.1:${PORT}/mcp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
  });
  assert.equal(res.status, 401);
});

test('lists tools', async () => {
  const { tools } = await client.listTools();
  const names = tools.map((t) => t.name);
  for (const n of ['create_iflow', 'deploy_iflow', 'test_iflow', 'get_message_logs', 'update_iflow_files']) assert.ok(names.includes(n), n);
  const schema = JSON.stringify(tools);
  assert.ok(!schema.includes('"nullable"'), 'schemas must not contain nullable (ChatGPT rejects it)');
});

test('create_iflow builds, uploads and deploys a full flow', async () => {
  const r = await call('create_iflow', {
    id: 'Order_Sync',
    name: 'Order Sync',
    packageId: 'DemoPkg',
    start: { type: 'https', path: '/orders' },
    steps: [
      { type: 'content_modifier', name: 'Set headers', headers: [{ name: 'Content-Type', value: 'application/json' }] },
      { type: 'groovy', name: 'Log body', script: 'def Message processData(Message message) { return message }' },
      { type: 'http_call', url: 'https://example.com/api?a=1&b=2', method: 'POST', auth: 'Basic', credentialName: 'EX_USER' },
    ],
    end: { type: 'none' },
  });
  assert.equal(r.isError, false, r.text);
  assert.equal(r.data.deployment.status, 'STARTED');
  assert.equal(r.data.runtimePath, '/http/orders');
  assert.ok(r.data.steps.includes('Created package DemoPkg'));

  const files = await zipToFiles(mock.state.uploads.at(-1).zip);
  const iflw = files['src/main/resources/scenarioflows/integrationflow/Order_Sync.iflw'].toString();
  assert.equal(XMLValidator.validate(iflw), true);
  assert.ok(files['src/main/resources/script/Log_body.groovy']);
  assert.match(files['META-INF/MANIFEST.MF'].toString(), /Bundle-SymbolicName: Order_Sync; singleton:=true/);

  // structural checks on the BPMN
  const doc = new XMLParser({ ignoreAttributes: false }).parse(iflw)['bpmn2:definitions'];
  const proc = doc['bpmn2:process'];
  const flows = [].concat(proc['bpmn2:sequenceFlow']);
  assert.equal(flows.length, 4); // start -> cm -> groovy -> request reply -> end
  const ids = new Set(
    [proc['bpmn2:startEvent'], proc['bpmn2:endEvent'], ...[].concat(proc['bpmn2:callActivity']), proc['bpmn2:serviceTask']].map((e) => e['@_id'])
  );
  for (const f of flows) assert.ok(ids.has(f['@_sourceRef']) && ids.has(f['@_targetRef']));
  const shapes = [].concat(doc['bpmndi:BPMNDiagram']['bpmndi:BPMNPlane']['bpmndi:BPMNShape']).map((s) => s['@_bpmnElement']);
  for (const id of ids) assert.ok(shapes.includes(id), `shape for ${id}`);
  assert.ok(iflw.includes('<value>a=1&amp;b=2</value>'));
});

test('refuses to overwrite unless asked, then overwrites', async () => {
  const spec = { id: 'Order_Sync', packageId: 'DemoPkg', start: { type: 'https', path: '/orders' }, end: { type: 'http', url: 'https://x.test' }, deploy: false };
  const first = await call('create_iflow', spec);
  assert.equal(first.isError, true);
  assert.match(first.text, /already exists/);
  const second = await call('create_iflow', { ...spec, overwrite: true });
  assert.equal(second.isError, false, second.text);
  assert.ok(second.data.steps.some((s) => s.startsWith('Replaced')));
});

test('reports deployment errors with the SAP message', async () => {
  const r = await call('create_iflow', { id: 'broken_flow', packageId: 'DemoPkg', start: { type: 'processdirect', address: '/x' }, end: { type: 'none' } });
  assert.equal(r.data.deployment.status, 'ERROR');
  assert.match(r.data.deployment.error, /missing credential/);
});

test('validation errors come back as tool errors', async () => {
  const r = await call('create_iflow', { id: 'bad id!', start: { type: 'https', path: '/a' } });
  assert.equal(r.isError, true);
  const r2 = await call('create_iflow', { id: 'ok_id', packageId: 'DemoPkg', start: { type: 'https', path: '/a' }, steps: [{ type: 'http_call', url: 'https://a', auth: 'Basic' }] });
  assert.match(r2.text, /credentialName is required/);
});

test('get_iflow, update_iflow_files and redeploy', async () => {
  const got = await call('get_iflow', { id: 'Order_Sync' });
  assert.equal(got.isError, false, got.text);
  const path = Object.keys(got.data.files).find((p) => p.endsWith('.iflw'));
  assert.ok(path);
  const upd = await call('update_iflow_files', {
    id: 'Order_Sync',
    files: [{ path: 'src/main/resources/script/new.groovy', content: '// hi' }],
    deploy: true,
  });
  assert.equal(upd.isError, false, upd.text);
  assert.equal(upd.data.deployment.status, 'STARTED');
  const files = await zipToFiles(mock.state.uploads.at(-1).zip);
  assert.equal(files['src/main/resources/script/new.groovy'].toString(), '// hi');
  assert.ok(files[path], 'existing files kept');
});

test('test_iflow, logs, endpoints, status', async () => {
  const t = await call('test_iflow', { iflowPath: '/http/orders', body: '{"a":1}' });
  assert.equal(t.data.status, 200);
  assert.equal(t.data.messageId, 'MSG-1');
  const logs = await call('get_message_logs', { iflowId: 'Order_Sync' });
  assert.equal(logs.data[0].status, 'FAILED');
  assert.match(logs.data[0].error, /UnknownHost/);
  const ep = await call('get_iflow_endpoints', { id: 'Order_Sync' });
  assert.equal(ep.data[0].urls[0], 'http://rt/http/Order_Sync');
  const st = await call('get_deploy_status', { id: 'nope' });
  assert.equal(st.data.status, 'NOT_DEPLOYED');
});

test('preview works without SAP and delete needs confirm', async () => {
  const p = await call('preview_iflow', { id: 'Preview_1', start: { type: 'soap', path: 'svc' }, steps: [{ type: 'xml_to_json' }], end: { type: 'processdirect', address: 'next' } });
  assert.equal(p.data.runtimePath, '/cxf/svc');
  const d1 = await call('delete_iflow', { id: 'Order_Sync', confirm: false });
  assert.equal(d1.isError, true);
  const d2 = await call('delete_iflow', { id: 'Order_Sync', confirm: true });
  assert.equal(d2.data.deleted, true);
});
