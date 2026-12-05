# SAP CPI iFlow Builder MCP

An MCP server that lets an AI agent (ChatGPT, Claude, Cursor…) **create, deploy and test SAP Cloud Integration iFlows** from a short description.

You say *"start: HTTPS on /orders, end: POST to https://api.example.com/orders"*. The agent turns that into a spec, and this server:

1. generates a complete iFlow project (manifest, `.iflw` BPMN, Groovy scripts),
2. creates the integration package if it is missing,
3. uploads the iFlow with `POST /api/v1/IntegrationDesigntimeArtifacts`,
4. deploys it and waits for `STARTED` or `ERROR` (with SAP's error text),
5. can send a test message and read the message processing log.

The iFlow opens normally in the Integration Suite designer, so you can keep editing it by hand.

This builds on [SAP-CPI-MCP](https://github.com/sandipan-das-sd/SAP-CPI-MCP), which reads message logs; this one also writes.

## Supported components

| Part | Types |
|---|---|
| Start | `https` (HTTPS sender), `soap` (SOAP 1.x sender), `processdirect` |
| Steps | `content_modifier` (body, headers, properties), `groovy`, `xml_to_json`, `http_call` (Request-Reply over HTTP), `processdirect_call` |
| End | `none` (reply to the caller), `http` (one-way HTTP receiver), `processdirect` |

HTTP auth: `None`, `Basic`, `OAuth2 Client Credentials`, `Client Certificate`, `Principal Propagation`. Credentials are never written into the iFlow. You reference security material by `credentialName`. Cloud Connector is supported with `proxyType: "sapcc"` and `locationId`.

Every component's XML (keys, versions, `cmdVariantUri`) was taken from iFlows exported by SAP Cloud Integration. A generated HTTPS→HTTP flow has exactly the same properties as SAP's own export.

For anything not in the table (timer start, router, splitter, mapping…), the agent can use `get_iflow` on a flow you built in the designer, learn its XML, and patch your flow with `update_iflow_files`.

## Tools

| Tool | What it does |
|---|---|
| `check_connection` | Verifies the SAP key and shows what is configured |
| `list_components` | Supported start/step/end types and their fields |
| `list_packages`, `create_package`, `list_iflows` | Package handling |
| `preview_iflow` | Generates the files without touching SAP |
| `create_iflow` | Generate + upload + deploy + wait (the main tool) |
| `get_iflow` | Download an iFlow and return its XML and scripts |
| `update_iflow_files` | Add, replace or delete files inside an iFlow, optional redeploy |
| `deploy_iflow`, `get_deploy_status`, `undeploy_iflow` | Runtime |
| `get_iflow_endpoints` | Public URLs of deployed flows |
| `test_iflow` | Calls the deployed flow with the integration-flow key |
| `get_message_logs` | Latest logs, with error text for failed messages |
| `delete_iflow` | Deletes a design-time iFlow (needs `confirm: true`) |

`create_iflow` never overwrites an existing iFlow unless `overwrite: true` is passed.

## SAP setup

You need the same two Process Integration Runtime instances as in SAP-CPI-MCP, but the **api** instance needs write roles.

1. **Plan `api`**: create (or edit) the instance and give it roles that allow editing packages, deploying and reading monitoring data. On current tenants these are `WorkspacePackagesEdit`, `WorkspaceArtifactsDeploy` and `MonitoringDataRead`. Check the role list in your cockpit, because SAP has renamed roles before. Grant type: Client Credentials. Create a service key and save it as `service-keys/api.json`.
2. **Plan `integration-flow`**, role `ESBMessaging.send`: only needed for `test_iflow`. Save its key as `service-keys/integration-flow.json`.
3. Any `credentialName` you use (Basic user, OAuth2 client) must be deployed under **Monitor → Security Material** first.

## Run locally

Requires Node.js 20.6 or newer.

```bash
npm install
cp .env.example .env        # fill in the key paths and MCP_AUTH_TOKEN
npm start                   # HTTP: http://127.0.0.1:8788/mcp
npm run stdio               # stdio, for Claude Desktop / Cursor
npm test                    # 9 end-to-end tests against a mock CPI tenant
```

### Claude Desktop / Cursor (stdio)

```json
{
  "mcpServers": {
    "sap-cpi-iflow": {
      "command": "node",
      "args": ["/path/to/sap-cpi-iflow-mcp/src/index.js", "--stdio"],
      "env": {
        "CPI_API_SERVICE_KEY": "/path/to/service-keys/api.json",
        "CPI_FLOW_SERVICE_KEY": "/path/to/service-keys/integration-flow.json",
        "CPI_DEFAULT_PACKAGE": "AIGeneratedFlows"
      }
    }
  }
}
```

### ChatGPT (HTTP, on your VPS)

```bash
sudo mkdir -p /opt/cpi-iflow-mcp && sudo cp -r . /opt/cpi-iflow-mcp && cd /opt/cpi-iflow-mcp
npm ci --omit=dev
sudo cp deploy/cpi-iflow-mcp.service /etc/systemd/system/
sudo systemctl daemon-reload && sudo systemctl enable --now cpi-iflow-mcp
# add deploy/nginx-location.conf to your HTTPS site, then: sudo nginx -t && sudo systemctl reload nginx
```

In ChatGPT, add a connector with authentication set to **No authentication** and URL

```
https://<your-domain>/iflow-mcp/<MCP_AUTH_TOKEN>
```

The token in the path is what protects the server. Keep that URL private. Clients that can send headers can use `https://<your-domain>/iflow-mcp/` with `Authorization: Bearer <MCP_AUTH_TOKEN>` instead.

## Example prompts

- "Create an iFlow Order_Sync in package Demo: HTTPS start on /orders, end by POSTing to https://httpbin.org/post. Deploy and test it with {"id": 1}."
- "Make a SOAP endpoint /customer that converts XML to JSON and calls https://api.example.com/customers with OAuth credential EX_OAUTH."
- "Add a Groovy step to Order_Sync that logs the body as an attachment, then redeploy."

## Project layout

```
src/index.js              entry point: HTTP (stateless Streamable HTTP) or --stdio
src/server.js             MCP tools
src/service.js            generate → upload → deploy workflows
src/iflow/generator.js    spec → .iflw XML, manifest, ZIP
src/iflow/components.js   adapter and step property sets
src/cpi/client.js         OData API client (OAuth, CSRF, deploy, logs, test calls)
src/cpi/config.js         env / service key loading
test/                     mock CPI tenant + end-to-end tests
deploy/                   systemd unit and nginx location
```
