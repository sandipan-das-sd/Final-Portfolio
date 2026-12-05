// MCP tool definitions for generating, deploying and testing SAP Cloud Integration iFlows.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { COMPONENT_CATALOG } from './iflow/components.js';
import { IflowService, runtimePathFor } from './service.js';

const INSTRUCTIONS = `This server builds SAP Cloud Integration (CPI) integration flows (iFlows) from a short description and deploys them to the user's tenant.

Typical workflow:
1. If the user only names a start and an end, turn that into a spec: start (https | soap | processdirect), optional steps, end (none | http | processdirect). Call list_components if you need the exact fields.
2. Call create_iflow. It creates the package if needed, uploads the iFlow, deploys it and waits for the runtime status.
3. If deployment ends in ERROR, read the error, fix the spec (or use update_iflow_files) and try again.
4. For HTTPS/SOAP starts, call test_iflow with a sample payload, then get_message_logs to see the processing result.

Rules: credentials are never put in the iFlow; HTTP receivers reference security material by credentialName, which must already exist in the tenant (Monitor > Security Material). iFlow ids may only contain letters, digits, "_", "." and "-". Do not overwrite or delete existing iFlows unless the user asked for it.`;

const tableRow = z.object({
  name: z.string().describe('Header or property name'),
  value: z.string().optional().describe('Value; meaning depends on type'),
  type: z.enum(['constant', 'expression', 'xpath', 'header', 'property']).optional().describe('Default constant'),
  action: z.enum(['Create', 'Delete']).optional().describe('Default Create'),
  datatype: z.string().optional().describe('Java type for xpath values, e.g. java.lang.String'),
});

const authEnum = z.enum(['None', 'Basic', 'OAuth2 Client Credentials', 'Client Certificate', 'Principal Propagation']);

const startSchema = z
  .object({
    type: z.enum(['https', 'soap', 'processdirect']),
    path: z.string().optional().describe('https/soap: endpoint path such as "/orders"'),
    address: z.string().optional().describe('processdirect: address such as "/common/logger"'),
    userRole: z.string().optional().describe('https/soap: role the caller needs; default ESBMessaging.send'),
    csrfProtection: z.boolean().optional().describe('https: require CSRF token; default false'),
    senderName: z.string().optional().describe('Label of the sender system in the diagram'),
  })
  .describe('How the iFlow is triggered');

const stepSchema = z.object({
  type: z.enum(['content_modifier', 'groovy', 'xml_to_json', 'http_call', 'processdirect_call']),
  name: z.string().optional().describe('Step label shown in the designer'),
  body: z.string().optional().describe('content_modifier: new message body (Camel simple expression allowed)'),
  headers: z.array(tableRow).optional().describe('content_modifier: headers to create or delete'),
  properties: z.array(tableRow).optional().describe('content_modifier: exchange properties to create or delete'),
  script: z.string().optional().describe('groovy: full Groovy source code'),
  scriptFile: z.string().optional().describe('groovy: file name, default derived from step name'),
  function: z.string().optional().describe('groovy: function to call, default processData'),
  suppressRootElement: z.boolean().optional().describe('xml_to_json: default true'),
  url: z.string().optional().describe('http_call: target URL, may contain a query string'),
  method: z.string().optional().describe('http_call: GET, POST, PUT, PATCH, DELETE; default POST'),
  auth: authEnum.optional().describe('http_call: default None'),
  credentialName: z.string().optional().describe('http_call: name of deployed security material'),
  timeoutMs: z.number().int().optional(),
  proxyType: z.enum(['default', 'sapcc']).optional().describe('sapcc = through SAP Cloud Connector'),
  locationId: z.string().optional().describe('Cloud Connector location id'),
  address: z.string().optional().describe('processdirect_call: address of the target iFlow'),
  receiverName: z.string().optional().describe('Label of the receiver system in the diagram'),
});

const endSchema = z
  .object({
    type: z.enum(['none', 'http', 'processdirect']),
    url: z.string().optional(),
    method: z.string().optional(),
    auth: authEnum.optional(),
    credentialName: z.string().optional(),
    timeoutMs: z.number().int().optional(),
    proxyType: z.enum(['default', 'sapcc']).optional(),
    locationId: z.string().optional(),
    address: z.string().optional(),
    receiverName: z.string().optional(),
  })
  .describe('What happens at the end of the flow');

const specShape = {
  id: z.string().describe('Technical iFlow id, e.g. "Order_To_ERP"'),
  name: z.string().optional().describe('Display name; defaults to id'),
  description: z.string().optional(),
  start: startSchema,
  steps: z.array(stepSchema).optional().describe('Steps between start and end, in order'),
  end: endSchema.optional(),
};

function ok(data) {
  return { content: [{ type: 'text', text: typeof data === 'string' ? data : JSON.stringify(data, null, 2) }] };
}

function fail(error) {
  const detail = error?.body ? `\n\nSAP response: ${String(error.body).slice(0, 1500)}` : '';
  return { isError: true, content: [{ type: 'text', text: `Error: ${error?.message || error}${detail}` }] };
}

function wrap(fn) {
  return async (args) => {
    try {
      return ok(await fn(args || {}));
    } catch (e) {
      return fail(e);
    }
  };
}

export function createServer({ client, config }) {
  const service = new IflowService(client, config);
  const server = new McpServer({ name: 'sap-cpi-iflow-builder', version: '0.1.0' }, { instructions: INSTRUCTIONS });
  const ro = { readOnlyHint: true, openWorldHint: true };
  const write = { readOnlyHint: false, destructiveHint: false, openWorldHint: true };
  const destructive = { readOnlyHint: false, destructiveHint: true, openWorldHint: true };

  const needApi = () => {
    if (config.apiMissing.length) {
      throw new Error(`SAP API key not configured. Missing: ${config.apiMissing.join(', ')}. Set CPI_API_SERVICE_KEY or the CPI_API_* variables.`);
    }
  };

  server.registerTool(
    'check_connection',
    { title: 'Check SAP connection', description: 'Checks that the SAP API key works and shows which features are configured.', inputSchema: {}, annotations: ro },
    wrap(async () => {
      needApi();
      const packages = await client.listPackages();
      return {
        tenant: config.api.url,
        apiKey: 'OK',
        packageCount: packages.length,
        testCalls: config.flow ? `enabled (${config.flow.url})` : 'disabled: integration-flow key not configured',
        defaultPackage: config.defaultPackage || null,
      };
    })
  );

  server.registerTool(
    'list_components',
    { title: 'List iFlow components', description: 'Lists the start types, steps and end types create_iflow supports, with their fields.', inputSchema: {}, annotations: { readOnlyHint: true, openWorldHint: false } },
    wrap(async () => COMPONENT_CATALOG)
  );

  server.registerTool(
    'list_packages',
    { title: 'List integration packages', description: 'Lists integration packages in the Design workspace.', inputSchema: {}, annotations: ro },
    wrap(async () => (needApi(), client.listPackages()))
  );

  server.registerTool(
    'create_package',
    {
      title: 'Create integration package',
      description: 'Creates an integration package. create_iflow also creates a missing package on its own.',
      inputSchema: { id: z.string().describe('Package id, letters/digits only, e.g. "OrderIntegrations"'), name: z.string().optional(), shortText: z.string().optional() },
      annotations: write,
    },
    wrap(async (a) => (needApi(), client.createPackage(a)))
  );

  server.registerTool(
    'list_iflows',
    { title: 'List iFlows in a package', description: 'Lists the integration flows in a package.', inputSchema: { packageId: z.string() }, annotations: ro },
    wrap(async ({ packageId }) => (needApi(), client.listIflows(packageId)))
  );

  server.registerTool(
    'preview_iflow',
    {
      title: 'Preview generated iFlow',
      description: 'Generates the iFlow files from a spec without touching SAP. Use it to check the result before create_iflow.',
      inputSchema: specShape,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    wrap(async (spec) => service.preview(spec))
  );

  server.registerTool(
    'create_iflow',
    {
      title: 'Create and deploy iFlow',
      description:
        'Generates an iFlow from start, steps and end, uploads it to the package (created if missing), deploys it and waits for STARTED or ERROR. Example: start {type:"https", path:"/orders"}, end {type:"http", url:"https://example.com/api/orders", method:"POST"}.',
      inputSchema: {
        ...specShape,
        packageId: z.string().optional().describe('Target package id; defaults to CPI_DEFAULT_PACKAGE'),
        packageName: z.string().optional().describe('Display name if the package has to be created'),
        overwrite: z.boolean().optional().describe('Replace an existing iFlow with the same id; default false'),
        deploy: z.boolean().optional().describe('Deploy after upload; default true'),
        waitForDeploy: z.boolean().optional().describe('Wait for the deployment result; default true'),
      },
      annotations: write,
    },
    wrap(async ({ packageId, packageName, overwrite, deploy, waitForDeploy, ...spec }) => {
      needApi();
      return service.createFromSpec(spec, { packageId, packageName, overwrite, deploy: deploy !== false, wait: waitForDeploy !== false });
    })
  );

  server.registerTool(
    'get_iflow',
    {
      title: 'Read iFlow',
      description: 'Downloads an iFlow and returns its .iflw XML, scripts and parameters. Use it to study an existing flow before editing.',
      inputSchema: { id: z.string(), includeAllFiles: z.boolean().optional().describe('Also return manifest, XSD, mappings and other text files') },
      annotations: ro,
    },
    wrap(async ({ id, includeAllFiles }) => (needApi(), service.readIflow(id, { includeAll: includeAllFiles })))
  );

  server.registerTool(
    'update_iflow_files',
    {
      title: 'Edit iFlow files',
      description:
        'Adds, replaces or deletes files inside an existing iFlow and uploads it again. Paths are relative to the project root, e.g. "src/main/resources/scenarioflows/integrationflow/<id>.iflw" or "src/main/resources/script/x.groovy". Always send the complete file content.',
      inputSchema: {
        id: z.string(),
        files: z.array(z.object({ path: z.string(), content: z.string().optional(), delete: z.boolean().optional() })).min(1),
        deploy: z.boolean().optional().describe('Deploy after upload; default false'),
      },
      annotations: write,
    },
    wrap(async ({ id, files, deploy }) => (needApi(), service.editFiles(id, files, { deploy: !!deploy })))
  );

  server.registerTool(
    'deploy_iflow',
    {
      title: 'Deploy iFlow',
      description: 'Deploys the active version of an iFlow and, by default, waits for STARTED or ERROR.',
      inputSchema: { id: z.string(), wait: z.boolean().optional().describe('Default true') },
      annotations: write,
    },
    wrap(async ({ id, wait }) => {
      needApi();
      const taskId = await client.deploy(id);
      return wait === false ? { id, taskId, status: 'DEPLOYING' } : { taskId, ...(await client.waitForDeploy(id)) };
    })
  );

  server.registerTool(
    'get_deploy_status',
    { title: 'Get deployment status', description: 'Runtime status of an iFlow, with the error text when it is ERROR.', inputSchema: { id: z.string() }, annotations: ro },
    wrap(async ({ id }) => (needApi(), client.runtimeStatus(id)))
  );

  server.registerTool(
    'get_iflow_endpoints',
    { title: 'Get iFlow endpoint URLs', description: 'Returns the public endpoint URLs of deployed iFlows (HTTPS, SOAP).', inputSchema: { id: z.string().optional() }, annotations: ro },
    wrap(async ({ id }) => (needApi(), client.endpoints(id)))
  );

  server.registerTool(
    'test_iflow',
    {
      title: 'Send a test message',
      description:
        'Calls a deployed HTTPS or SOAP iFlow with the integration-flow key and returns the HTTP status, response body and message id. Give either iflowPath (e.g. "/http/orders") or a full url.',
      inputSchema: {
        iflowPath: z.string().optional().describe('Runtime path: "/http/<path>" for HTTPS, "/cxf/<path>" for SOAP'),
        url: z.string().optional(),
        method: z.string().optional().describe('Default POST'),
        body: z.string().optional(),
        contentType: z.string().optional().describe('Default application/json'),
      },
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    },
    wrap(async ({ iflowPath, url, method, body, contentType }) => {
      if (!iflowPath && !url) throw new Error('Give iflowPath or url.');
      return client.testCall({ path: iflowPath, url, method: (method || 'POST').toUpperCase(), body: body ?? '', contentType: contentType || 'application/json' });
    })
  );

  server.registerTool(
    'get_message_logs',
    {
      title: 'Get message processing logs',
      description: 'Latest message processing logs, optionally for one iFlow or status (COMPLETED, FAILED, RETRY, PROCESSING). Includes error text for failed messages when the tenant provides it.',
      inputSchema: {
        iflowId: z.string().optional(),
        status: z.string().optional(),
        top: z.number().int().min(1).max(50).optional().describe('Default 10'),
      },
      annotations: ro,
    },
    wrap(async ({ iflowId, status, top }) => {
      needApi();
      const logs = await client.messageLogs({ iflowId, status, top: top || 10 });
      for (const l of logs.slice(0, 5)) {
        if (l.status === 'FAILED') l.error = (await client.messageError(l.messageGuid)) || undefined;
      }
      return logs.length ? logs : 'No processed messages found.';
    })
  );

  server.registerTool(
    'undeploy_iflow',
    { title: 'Undeploy iFlow', description: 'Stops and removes an iFlow from the runtime. The design-time iFlow is kept.', inputSchema: { id: z.string() }, annotations: destructive },
    wrap(async ({ id }) => (needApi(), await client.undeploy(id), { id, status: 'UNDEPLOYED' }))
  );

  server.registerTool(
    'delete_iflow',
    {
      title: 'Delete iFlow',
      description: 'Permanently deletes an iFlow from the Design workspace. Only use when the user explicitly asked. Undeploy it first if it is running.',
      inputSchema: { id: z.string(), confirm: z.boolean().describe('Must be true') },
      annotations: destructive,
    },
    wrap(async ({ id, confirm }) => {
      if (confirm !== true) throw new Error('Set confirm=true to delete.');
      needApi();
      await client.deleteIflow(id);
      return { id, deleted: true };
    })
  );

  return server;
}

export { runtimePathFor };
