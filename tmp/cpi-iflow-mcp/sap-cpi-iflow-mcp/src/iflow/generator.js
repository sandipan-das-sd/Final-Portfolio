// Turns a start / steps / end spec into a complete SAP Cloud Integration iFlow project
// (manifest, project files, .iflw BPMN and Groovy scripts) and zips it for upload.
import JSZip from 'jszip';
import { esc, ext } from './xml.js';
import {
  COLLABORATION_PROPS,
  PROCESS_PROPS,
  START_EVENT_PROPS,
  END_EVENT_PROPS,
  senderAdapter,
  receiverAdapter,
  stepElement,
} from './components.js';

export const IFLOW_ID_PATTERN = /^[A-Za-z0-9_.-]{1,100}$/;

const IMPORT_PACKAGE =
  'com.sap.esb.application.services.cxf.interceptor,com.sap.esb.security,com.sap.it.op.agent.api,' +
  'com.sap.it.op.agent.collector.camel,com.sap.it.op.agent.collector.cxf,com.sap.it.op.agent.mpl,javax.jms,' +
  'javax.jws,javax.wsdl,javax.xml.bind.annotation,javax.xml.namespace,javax.xml.ws,org.apache.camel;version="2.8",' +
  'org.apache.camel.builder;version="2.8",org.apache.camel.builder.xml;version="2.8",org.apache.camel.component.cxf,' +
  'org.apache.camel.model;version="2.8",org.apache.camel.processor;version="2.8",' +
  'org.apache.camel.processor.aggregate;version="2.8",org.apache.camel.spring.spi;version="2.8",' +
  'org.apache.commons.logging,org.apache.cxf.binding,org.apache.cxf.binding.soap,org.apache.cxf.binding.soap.spring,' +
  'org.apache.cxf.bus,org.apache.cxf.bus.resource,org.apache.cxf.bus.spring,org.apache.cxf.buslifecycle,' +
  'org.apache.cxf.catalog,org.apache.cxf.configuration.jsse;version="2.5",org.apache.cxf.configuration.spring,' +
  'org.apache.cxf.endpoint,org.apache.cxf.headers,org.apache.cxf.interceptor,' +
  'org.apache.cxf.management.counters;version="2.5",org.apache.cxf.message,org.apache.cxf.phase,' +
  'org.apache.cxf.resource,org.apache.cxf.service.factory,org.apache.cxf.service.model,org.apache.cxf.transport,' +
  'org.apache.cxf.transport.common.gzip,org.apache.cxf.transport.http,org.apache.cxf.transport.http.policy,' +
  'org.apache.cxf.workqueue,org.apache.cxf.ws.rm.persistence,org.apache.cxf.wsdl11,' +
  'org.osgi.framework;version="1.6.0",org.slf4j;version="1.6",' +
  'org.springframework.beans.factory.config;version="3.0",com.sap.esb.camel.security.cms,org.apache.camel.spi,' +
  'com.sap.esb.webservice.audit.log,com.sap.esb.camel.endpoint.configurator.api,' +
  'com.sap.esb.camel.jdbc.idempotency.reorg,javax.sql,org.apache.camel.processor.idempotent.jdbc,' +
  'org.osgi.service.blueprint;version="[1.0.0,2.0.0)"';

// JAR manifest lines are limited to 72 bytes; longer values continue on lines starting with a space.
function manifestLine(name, value) {
  const line = `${name}: ${value}`;
  const bytes = Buffer.from(line, 'utf8');
  if (bytes.length <= 72) return line + '\r\n';
  const out = [bytes.subarray(0, 72).toString('utf8')];
  for (let i = 72; i < bytes.length; i += 71) out.push(' ' + bytes.subarray(i, i + 71).toString('utf8'));
  return out.join('\r\n') + '\r\n';
}

export function buildManifest(id, name, version = '1.0.0') {
  return (
    manifestLine('Manifest-Version', '1.0') +
    manifestLine('Bundle-ManifestVersion', '2') +
    manifestLine('Bundle-Name', name) +
    manifestLine('Bundle-SymbolicName', `${id}; singleton:=true`) +
    manifestLine('Bundle-Version', version) +
    manifestLine('SAP-BundleType', 'IntegrationFlow') +
    manifestLine('SAP-NodeType', 'IFLMAP') +
    manifestLine('SAP-RuntimeProfile', 'iflmap') +
    manifestLine('Import-Package', IMPORT_PACKAGE) +
    manifestLine('Origin-Bundle-Name', name) +
    manifestLine('Origin-Bundle-SymbolicName', id) +
    '\r\n'
  );
}

function projectFile(id) {
  return `<?xml version="1.0" encoding="UTF-8"?><projectDescription>
   <name>${esc(id)}</name>
   <comment/>
   <projects/>
   <buildSpec>
      <buildCommand>
         <name>org.eclipse.jdt.core.javabuilder</name>
         <arguments/>
      </buildCommand>
   </buildSpec>
   <natures>
      <nature>org.eclipse.jdt.core.javanature</nature>
      <nature>com.sap.ide.ifl.project.support.project.nature</nature>
      <nature>com.sap.ide.ifl.bsn</nature>
   </natures>
</projectDescription>`;
}

function propEscape(s) {
  return String(s ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/[^\x20-\x7e\\]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
}

function safeFileName(name) {
  return String(name).replace(/[^A-Za-z0-9_.-]+/g, '_').replace(/^_+|_+$/g, '') || 'script';
}

// Checks a spec and fills in defaults. Throws a readable error on the first problem found.
export function normalizeSpec(input) {
  const spec = structuredClone(input);
  if (!spec.id || !IFLOW_ID_PATTERN.test(spec.id)) {
    throw new Error('id is required and may only contain letters, digits, "_", "." and "-" (max 100 chars).');
  }
  spec.name = spec.name || spec.id;
  spec.steps = spec.steps || [];
  spec.end = spec.end || { type: 'none' };
  if (!spec.start || !spec.start.type) throw new Error('start.type is required (https, soap or processdirect).');

  const needPath = (obj, field, label) => {
    if (!obj[field]) throw new Error(`${label}.${field} is required.`);
    if (!obj[field].startsWith('/')) obj[field] = '/' + obj[field];
  };
  if (spec.start.type === 'https' || spec.start.type === 'soap') needPath(spec.start, 'path', 'start');
  if (spec.start.type === 'processdirect') needPath(spec.start, 'address', 'start');

  const usedScripts = new Set();
  spec.steps.forEach((s, i) => {
    const label = `steps[${i}]`;
    if (s.type === 'http_call' && !s.url) throw new Error(`${label}.url is required.`);
    if (s.type === 'processdirect_call') needPath(s, 'address', label);
    if ((s.type === 'http_call') && s.auth && s.auth !== 'None' && !s.credentialName) {
      throw new Error(`${label}.credentialName is required when auth is "${s.auth}".`);
    }
    if (s.type === 'groovy') {
      if (!s.script) throw new Error(`${label}.script (Groovy source) is required.`);
      let file = safeFileName(s.scriptFile || s.name || `script${i + 1}`);
      if (!/\.(groovy|gsh)$/i.test(file)) file += '.groovy';
      let n = 2;
      const base = file.replace(/\.(groovy|gsh)$/i, '');
      while (usedScripts.has(file.toLowerCase())) file = `${base}_${n++}.groovy`;
      usedScripts.add(file.toLowerCase());
      s.scriptFile = file;
    }
  });
  if (spec.end.type === 'http') {
    if (!spec.end.url) throw new Error('end.url is required for an http end.');
    if (spec.end.auth && spec.end.auth !== 'None' && !spec.end.credentialName) {
      throw new Error(`end.credentialName is required when auth is "${spec.end.auth}".`);
    }
  }
  if (spec.end.type === 'processdirect') needPath(spec.end, 'address', 'end');
  return spec;
}

// Builds the .iflw BPMN2 XML.
export function buildIflowXml(spec) {
  let seq = 1;
  const nextId = (prefix) => `${prefix}_${seq++}`;

  const participants = [];
  const messageFlows = [];
  const shapes = [];
  const edges = [];
  const nodes = []; // process elements in order: {id, xml, shapeW, shapeH}

  // Layout constants
  const POOL_X = 250, POOL_Y = 60, POOL_H = 220, ROW_Y = 158, GAP = 150;
  const RECEIVER_Y = POOL_Y + POOL_H + 60;

  const senderId = nextId('Participant');
  const senderName = spec.start.senderName || 'Sender';
  participants.push(
    `        <bpmn2:participant id="${senderId}" ifl:type="EndpointSender" name="${esc(senderName)}">\n` +
      ext([['enableBasicAuthentication', 'false'], ['ifl:type', 'EndpointSender']]) +
      `\n        </bpmn2:participant>`
  );
  shapes.push({ id: senderId, x: 40, y: 100, w: 100, h: 140 });

  const processId = 'Process_1';
  const poolId = 'Participant_Process_1';

  // Start event
  const startId = nextId('StartEvent');
  nodes.push({ id: startId, kind: 'start', w: 32, h: 32 });

  // Steps
  const receivers = []; // {participantId, name, sourceId, adapter}
  spec.steps.forEach((step, i) => {
    const el = stepElement(step);
    const id = nextId(el.tag === 'serviceTask' ? 'ServiceTask' : 'CallActivity');
    nodes.push({ id, kind: 'step', tag: el.tag, name: step.name || `${el.defaultName} ${i + 1}`, props: el.props, w: 100, h: 60 });
    if (step.type === 'http_call' || step.type === 'processdirect_call') {
      receivers.push({ name: step.receiverName || `Receiver${receivers.length + 1}`, sourceId: id, target: step });
    }
  });

  // End event
  const endId = nextId('EndEvent');
  nodes.push({ id: endId, kind: 'end', w: 32, h: 32 });
  if (spec.end.type === 'http' || spec.end.type === 'processdirect') {
    receivers.push({ name: spec.end.receiverName || `Receiver${receivers.length + 1}`, sourceId: endId, target: spec.end });
  }

  // Positions inside the pool
  let x = POOL_X + 42;
  for (const n of nodes) {
    n.x = x;
    n.y = ROW_Y - n.h / 2;
    n.cx = x + n.w / 2;
    x += n.w + (GAP - 50);
  }
  const poolW = Math.max(569, x - POOL_X + 40);
  shapes.push({ id: poolId, x: POOL_X, y: POOL_Y, w: poolW, h: POOL_H });

  // Sequence flows
  const seqFlows = [];
  for (let i = 0; i < nodes.length - 1; i++) {
    const fid = nextId('SequenceFlow');
    seqFlows.push({ id: fid, from: nodes[i], to: nodes[i + 1] });
    nodes[i].outgoing = fid;
    nodes[i + 1].incoming = fid;
  }

  // Sender message flow
  const sender = senderAdapter(spec.start, senderName);
  const senderFlowId = nextId('MessageFlow');
  messageFlows.push(
    `        <bpmn2:messageFlow id="${senderFlowId}" name="${esc(sender.name)}" sourceRef="${senderId}" targetRef="${startId}">\n` +
      ext(sender.props) +
      `\n        </bpmn2:messageFlow>`
  );
  edges.push({ id: senderFlowId, from: senderId, to: startId, pts: [[90, 170], [nodes[0].cx, ROW_Y]] });

  // Receivers
  for (const r of receivers) {
    const pid = nextId('Participant');
    participants.push(
      `        <bpmn2:participant id="${pid}" ifl:type="EndpointRecevier" name="${esc(r.name)}">\n` +
        ext([['ifl:type', 'EndpointRecevier']]) +
        `\n        </bpmn2:participant>`
    );
    const src = nodes.find((n) => n.id === r.sourceId);
    shapes.push({ id: pid, x: src.cx - 50, y: RECEIVER_Y, w: 100, h: 140 });
    const adapter = receiverAdapter(r.target, r.name);
    const mfId = nextId('MessageFlow');
    messageFlows.push(
      `        <bpmn2:messageFlow id="${mfId}" name="${esc(adapter.name)}" sourceRef="${r.sourceId}" targetRef="${pid}">\n` +
        ext(adapter.props) +
        `\n        </bpmn2:messageFlow>`
    );
    edges.push({ id: mfId, from: r.sourceId, to: pid, pts: [[src.cx, src.y + src.h], [src.cx, RECEIVER_Y + 70]] });
  }

  // Process elements
  const processEls = nodes.map((n) => {
    const io =
      (n.incoming ? `\n            <bpmn2:incoming>${n.incoming}</bpmn2:incoming>` : '') +
      (n.outgoing ? `\n            <bpmn2:outgoing>${n.outgoing}</bpmn2:outgoing>` : '');
    if (n.kind === 'start') {
      return `        <bpmn2:startEvent id="${n.id}" name="Start">\n${ext(START_EVENT_PROPS)}${io}\n            <bpmn2:messageEventDefinition/>\n        </bpmn2:startEvent>`;
    }
    if (n.kind === 'end') {
      return `        <bpmn2:endEvent id="${n.id}" name="End">\n${ext(END_EVENT_PROPS)}${io}\n            <bpmn2:messageEventDefinition/>\n        </bpmn2:endEvent>`;
    }
    return `        <bpmn2:${n.tag} id="${n.id}" name="${esc(n.name)}">\n${ext(n.props)}${io}\n        </bpmn2:${n.tag}>`;
  });
  for (const f of seqFlows) {
    processEls.push(`        <bpmn2:sequenceFlow id="${f.id}" sourceRef="${f.from.id}" targetRef="${f.to.id}"/>`);
    edges.push({ id: f.id, from: f.from.id, to: f.to.id, pts: [[f.from.cx, ROW_Y], [f.to.cx, ROW_Y]] });
  }
  for (const n of nodes) shapes.push({ id: n.id, x: n.x, y: n.y, w: n.w, h: n.h });

  const shapeXml = shapes
    .map(
      (s) =>
        `            <bpmndi:BPMNShape bpmnElement="${s.id}" id="BPMNShape_${s.id}">\n` +
        `                <dc:Bounds height="${s.h.toFixed(1)}" width="${s.w.toFixed(1)}" x="${s.x.toFixed(1)}" y="${s.y.toFixed(1)}"/>\n` +
        `            </bpmndi:BPMNShape>`
    )
    .join('\n');
  const edgeXml = edges
    .map(
      (e) =>
        `            <bpmndi:BPMNEdge bpmnElement="${e.id}" id="BPMNEdge_${e.id}" sourceElement="BPMNShape_${e.from}" targetElement="BPMNShape_${e.to}">\n` +
        e.pts.map(([px, py]) => `                <di:waypoint x="${px.toFixed(1)}" xsi:type="dc:Point" y="${py.toFixed(1)}"/>`).join('\n') +
        `\n            </bpmndi:BPMNEdge>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?><bpmn2:definitions xmlns:bpmn2="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI" xmlns:dc="http://www.omg.org/spec/DD/20100524/DC" xmlns:di="http://www.omg.org/spec/DD/20100524/DI" xmlns:ifl="http:///com.sap.ifl.model/Ifl.xsd" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" id="Definitions_1">
    <bpmn2:collaboration id="Collaboration_1" name="Default Collaboration">
${ext(COLLABORATION_PROPS, '        ')}
${participants.join('\n')}
        <bpmn2:participant id="${poolId}" ifl:type="IntegrationProcess" name="Integration Process" processRef="${processId}">
            <bpmn2:extensionElements/>
        </bpmn2:participant>
${messageFlows.join('\n')}
    </bpmn2:collaboration>
    <bpmn2:process id="${processId}" name="Integration Process">
${ext(PROCESS_PROPS, '        ')}
${processEls.join('\n')}
    </bpmn2:process>
    <bpmndi:BPMNDiagram id="BPMNDiagram_1" name="Default Collaboration Diagram">
        <bpmndi:BPMNPlane bpmnElement="Collaboration_1" id="BPMNPlane_1">
${shapeXml}
${edgeXml}
        </bpmndi:BPMNPlane>
    </bpmndi:BPMNDiagram>
</bpmn2:definitions>
`;
}

// Returns { files: { path: content }, iflowPath, spec } for a spec.
export function buildIflowProject(input) {
  const spec = normalizeSpec(input);
  const iflowPath = `src/main/resources/scenarioflows/integrationflow/${spec.id}.iflw`;
  const files = {
    'META-INF/MANIFEST.MF': buildManifest(spec.id, spec.name, spec.version || '1.0.0'),
    '.project': projectFile(spec.id),
    'metainfo.prop': `#Store metainfo properties\n#${new Date().toUTCString()}\ndescription=${propEscape(spec.description || '')}\n`,
    'src/main/resources/parameters.prop': `#${new Date().toUTCString()}\n`,
    'src/main/resources/parameters.propdef':
      '<?xml version="1.0" encoding="UTF-8" standalone="no"?><parameters><param_references/></parameters>',
    [iflowPath]: buildIflowXml(spec),
  };
  for (const s of spec.steps) {
    if (s.type === 'groovy') files[`src/main/resources/script/${s.scriptFile}`] = s.script;
  }
  return { files, iflowPath, spec };
}

export async function filesToZip(files) {
  const zip = new JSZip();
  for (const [path, content] of Object.entries(files)) zip.file(path, content);
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}

export async function zipToFiles(buffer) {
  const zip = await JSZip.loadAsync(buffer);
  const files = {};
  for (const [path, entry] of Object.entries(zip.files)) {
    if (!entry.dir) files[path] = await entry.async('nodebuffer');
  }
  return files;
}

const TEXT_EXT = /\.(iflw|xml|groovy|gsh|js|prop|propdef|mf|project|xsd|wsdl|xsl|xslt|json|mmap|txt|edmx|csv)$/i;
export function isTextPath(path) {
  return TEXT_EXT.test(path) || path.endsWith('.project') || path.endsWith('MANIFEST.MF');
}

export async function buildIflowZip(input) {
  const project = buildIflowProject(input);
  return { ...project, zip: await filesToZip(project.files) };
}
