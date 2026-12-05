// Property sets for each supported component. Keys, versions and cmdVariantUri values are taken
// from integration flows exported from SAP Cloud Integration, so the tenant accepts them as-is.
import { cmTable } from './xml.js';

export const COLLABORATION_PROPS = [
  ['namespaceMapping', ''],
  ['httpSessionHandling', 'None'],
  ['accessControlMaxAge', ''],
  ['returnExceptionToSender', 'false'],
  ['log', 'All events'],
  ['corsEnabled', 'false'],
  ['exposedHeaders', ''],
  ['componentVersion', '1.2'],
  ['allowedHeaderList', ''],
  ['ServerTrace', 'false'],
  ['allowedOrigins', ''],
  ['accessControlAllowCredentials', 'false'],
  ['allowedHeaders', ''],
  ['allowedMethods', ''],
  ['cmdVariantUri', 'ctype::IFlowVariant/cname::IFlowConfiguration/version::1.2.4'],
];

export const PROCESS_PROPS = [
  ['transactionTimeout', '30'],
  ['componentVersion', '1.2'],
  ['cmdVariantUri', 'ctype::FlowElementVariant/cname::IntegrationProcess/version::1.2.1'],
  ['transactionalHandling', 'Not Required'],
];

export const START_EVENT_PROPS = [
  ['componentVersion', '1.0'],
  ['cmdVariantUri', 'ctype::FlowstepVariant/cname::MessageStartEvent/version::1.0'],
];

export const END_EVENT_PROPS = [
  ['componentVersion', '1.1'],
  ['cmdVariantUri', 'ctype::FlowstepVariant/cname::MessageEndEvent/version::1.1.0'],
];

// ---------- Sender adapters (message flow: Sender participant -> Start event) ----------

export function senderAdapter(start, systemName) {
  switch (start.type) {
    case 'https':
      return {
        name: 'HTTPS',
        props: [
          ['ComponentType', 'HTTPS'],
          ['Description', ''],
          ['maximumBodySize', String(start.maxBodySizeMb ?? 40)],
          ['ComponentNS', 'sap'],
          ['componentVersion', '1.5'],
          ['urlPath', start.path],
          ['Name', 'HTTPS'],
          ['TransportProtocolVersion', '1.5.2'],
          ['ComponentSWCVName', 'external'],
          ['system', systemName],
          ['xsrfProtection', start.csrfProtection ? '1' : '0'],
          ['TransportProtocol', 'HTTPS'],
          ['cmdVariantUri', 'ctype::AdapterVariant/cname::sap:HTTPS/tp::HTTPS/mp::None/direction::Sender/version::1.5.2'],
          ['userRole', start.userRole || 'ESBMessaging.send'],
          ['senderAuthType', 'RoleBased'],
          ['MessageProtocol', 'None'],
          ['MessageProtocolVersion', '1.5.2'],
          ['ComponentSWCVId', '1.5.2'],
          ['direction', 'Sender'],
          ['clientCertificates', ''],
        ],
      };
    case 'soap':
      return {
        name: 'SOAP',
        props: [
          ['Description', ''],
          ['WSSecurityType', 'VerifyMessage'],
          ['PublicKeyAliasResponseEncryption', ''],
          ['ComponentNS', 'sap'],
          ['maximumAttachmentSize', '100'],
          ['Name', 'SOAP'],
          ['TransportProtocolVersion', '1.8.0'],
          ['ComponentSWCVName', 'external'],
          ['useWSAddressing', '0'],
          ['soapWsdlURL', ''],
          ['soapOptions', 'cxfRobust'],
          ['CheckTimeStamp', '0'],
          ['soapServiceName', ''],
          ['WSSecurity_SignatureAlgorithm_Inbound', 'SHA1'],
          ['SigningOrder', 'SignBeforeEncryption'],
          ['MessageProtocol', 'SOAP 1.x'],
          ['ComponentSWCVId', '1.8.0'],
          ['direction', 'Sender'],
          ['clientCertificates', ''],
          ['X509TokenAssertion', 'WssX509V3Token10'],
          ['ComponentType', 'SOAP'],
          ['address', start.path],
          ['maximumBodySize', String(start.maxBodySizeMb ?? 40)],
          ['soapWsdlPortName', ''],
          ['componentVersion', '1.7'],
          ['messageExchangePattern', 'RequestReply'],
          ['WSSecurity', 'None'],
          ['PrivateKeyAliasResponseSigning', ''],
          ['system', systemName],
          ['SaveIncomingSignedMessage', '0'],
          ['SenderBasicSecurityProfileCompliant', '1'],
          ['RecipientTokenIncludeStrategy', 'Never'],
          ['AlgorithmSuiteAssertion', 'Basic128Rsa15'],
          ['serviceDefinition', 'Manual'],
          ['TransportProtocol', 'HTTP'],
          ['cmdVariantUri', 'ctype::AdapterVariant/cname::sap:SOAP/tp::HTTP/mp::SOAP 1.x/direction::Sender/version::1.7.1'],
          ['userRole', start.userRole || 'ESBMessaging.send'],
          ['InitiatorTokenIncludeStrategy', 'AlwaysToRecipient'],
          ['senderAuthType', 'RoleBased'],
          ['MessageProtocolVersion', '1.8.0'],
        ],
      };
    case 'processdirect':
      return {
        name: 'ProcessDirect',
        props: [
          ['ComponentType', 'ProcessDirect'],
          ['Description', ''],
          ['address', start.address],
          ['ComponentNS', 'sap'],
          ['Vendor', 'SAP'],
          ['componentVersion', '1.1'],
          ['Name', 'ProcessDirect'],
          ['TransportProtocolVersion', '1.1.2'],
          ['ComponentSWCVName', 'external'],
          ['system', systemName],
          ['TransportProtocol', 'Not Applicable'],
          ['cmdVariantUri', 'ctype::AdapterVariant/cname::ProcessDirect/vendor::SAP/tp::Not Applicable/mp::Not Applicable/direction::Sender/version::1.1.2'],
          ['MessageProtocol', 'Not Applicable'],
          ['MessageProtocolVersion', '1.1.2'],
          ['ComponentSWCVId', '1.1.2'],
          ['direction', 'Sender'],
        ],
      };
    default:
      throw new Error(`Unsupported start type "${start.type}"`);
  }
}

// ---------- Receiver adapters (message flow: step/End event -> Receiver participant) ----------

function splitUrl(url) {
  const i = url.indexOf('?');
  return i === -1 ? [url, ''] : [url.slice(0, i), url.slice(i + 1)];
}

export function receiverAdapter(target, systemName) {
  switch (target.type) {
    case 'http':
    case 'http_call': {
      const [base, query] = splitUrl(target.url);
      const auth = target.auth || 'None';
      return {
        name: 'HTTP',
        props: [
          ['Description', ''],
          ['methodSourceExpression', ''],
          ['apiArtifactType', ''],
          ['providerAuth', ''],
          ['ComponentNS', 'sap'],
          ['privateKeyAlias', ''],
          ['httpMethod', (target.method || 'POST').toUpperCase()],
          ['allowedResponseHeaders', target.allowedResponseHeaders ?? '*'],
          ['Name', 'HTTP'],
          ['internetProxyType', ''],
          ['TransportProtocolVersion', '1.16.1'],
          ['ComponentSWCVName', 'external'],
          ['proxyPort', ''],
          ['enableMPLAttachments', 'true'],
          ['httpAddressQuery', query],
          ['httpRequestTimeout', String(target.timeoutMs ?? 60000)],
          ['MessageProtocol', 'None'],
          ['ComponentSWCVId', '1.16.1'],
          ['providerName', ''],
          ['allowedRequestHeaders', target.allowedRequestHeaders ?? ''],
          ['direction', 'Receiver'],
          ['ComponentType', 'HTTP'],
          ['httpShouldSendBody', target.sendBodyForGet ? 'true' : 'false'],
          ['throwExceptionOnFailure', 'true'],
          ['proxyType', target.proxyType || 'default'],
          ['componentVersion', '1.16'],
          ['retryIteration', '1'],
          ['proxyHost', ''],
          ['providerUrl', ''],
          ['retryOnConnectionFailure', 'false'],
          ['system', systemName],
          ['authenticationMethod', auth],
          ['locationID', target.locationId ?? ''],
          ['retryInterval', '5'],
          ['TransportProtocol', 'HTTP'],
          ['cmdVariantUri', 'ctype::AdapterVariant/cname::sap:HTTP/tp::HTTP/mp::None/direction::Receiver/version::1.16.1'],
          ['credentialName', auth === 'None' ? '' : target.credentialName || ''],
          ['httpErrorResponseCodes', ''],
          ['MessageProtocolVersion', '1.16.1'],
          ['httpAddressWithoutQuery', base],
          ['providerRelativeUrl', ''],
        ],
      };
    }
    case 'processdirect':
    case 'processdirect_call':
      return {
        name: 'ProcessDirect',
        props: [
          ['ComponentType', 'ProcessDirect'],
          ['Description', ''],
          ['address', target.address],
          ['ComponentNS', 'sap'],
          ['Vendor', 'SAP'],
          ['componentVersion', '1.1'],
          ['Name', 'ProcessDirect'],
          ['TransportProtocolVersion', '1.1.1'],
          ['ComponentSWCVName', 'external'],
          ['system', systemName],
          ['TransportProtocol', 'Not Applicable'],
          ['cmdVariantUri', 'ctype::AdapterVariant/cname::ProcessDirect/vendor::SAP/tp::Not Applicable/mp::Not Applicable/direction::Receiver/version::1.1.1'],
          ['MessageProtocol', 'Not Applicable'],
          ['MessageProtocolVersion', '1.1.1'],
          ['ComponentSWCVId', '1.1.1'],
          ['direction', 'Receiver'],
        ],
      };
    default:
      throw new Error(`Unsupported receiver type "${target.type}"`);
  }
}

// ---------- Flow steps inside the Integration Process ----------

export function stepElement(step) {
  switch (step.type) {
    case 'content_modifier':
      return {
        tag: 'callActivity',
        defaultName: 'Content Modifier',
        props: [
          ['bodyType', 'expression'],
          ['propertyTable', cmTable(step.properties)],
          ['headerTable', cmTable(step.headers)],
          ['wrapContent', step.body ?? ''],
          ['componentVersion', '1.6'],
          ['activityType', 'Enricher'],
          ['cmdVariantUri', 'ctype::FlowstepVariant/cname::Enricher/version::1.6.0'],
        ],
      };
    case 'groovy':
      return {
        tag: 'callActivity',
        defaultName: 'Groovy Script',
        props: [
          ['scriptFunction', step.function || 'processData'],
          ['scriptBundleId', ''],
          ['componentVersion', '1.1'],
          ['activityType', 'Script'],
          ['cmdVariantUri', 'ctype::FlowstepVariant/cname::GroovyScript/version::1.1.1'],
          ['subActivityType', 'GroovyScript'],
          ['script', step.scriptFile],
        ],
      };
    case 'xml_to_json':
      return {
        tag: 'callActivity',
        defaultName: 'XML to JSON Converter',
        props: [
          ['xmlJsonUseStreaming', 'false'],
          ['xmlJsonSuppressRootElement', step.suppressRootElement === false ? 'false' : 'true'],
          ['xmlJsonPathTable', ''],
          ['jsonOutputEncoding', ''],
          ['jsonNamespaceMapping', ''],
          ['xmlJsonConvertAllElements', 'specific'],
          ['activityType', 'XmlToJsonConverter'],
          ['cmdVariantUri', 'ctype::FlowstepVariant/cname::XmlToJsonConverter'],
          ['useNamespaces', 'true'],
          ['jsonNamespaceSeparator', ':'],
        ],
      };
    case 'http_call':
    case 'processdirect_call':
      return {
        tag: 'serviceTask',
        defaultName: 'Request Reply',
        props: [
          ['componentVersion', '1.0'],
          ['activityType', 'ExternalCall'],
          ['cmdVariantUri', 'ctype::FlowstepVariant/cname::ExternalCall/version::1.0.4'],
        ],
      };
    default:
      throw new Error(`Unsupported step type "${step.type}"`);
  }
}

export const COMPONENT_CATALOG = {
  start: {
    https: 'HTTPS sender. Fields: path (required, e.g. "/orders"), userRole (default ESBMessaging.send), csrfProtection (default false), maxBodySizeMb (default 40). Called at https://<runtime-host>/http<path>.',
    soap: 'SOAP 1.x sender (request-reply, manual service definition). Fields: path (required). Called at https://<runtime-host>/cxf<path>.',
    processdirect: 'ProcessDirect sender, called by another iFlow on the same tenant. Fields: address (required, e.g. "/common/logger").',
  },
  steps: {
    content_modifier: 'Set message body, headers and exchange properties. Fields: name, body (Camel simple expression, e.g. "${in.body}" or a literal), headers[] and properties[] each {name, value, type: constant|expression|xpath|header|property, action: Create|Delete, datatype}.',
    groovy: 'Groovy script step. Fields: name, script (full Groovy source), scriptFile (default <step-name>.groovy), function (default processData). The script is stored in src/main/resources/script/.',
    xml_to_json: 'XML to JSON converter. Fields: name, suppressRootElement (default true).',
    http_call: 'Request-Reply to an HTTP endpoint; the response replaces the message body and the flow continues. Fields: url (required), method (default POST), auth: None|Basic|OAuth2 Client Credentials|Client Certificate|Principal Propagation, credentialName (security material name, needed unless auth is None), timeoutMs, receiverName, proxyType (default|sapcc), locationId.',
    processdirect_call: 'Request-Reply to another iFlow through ProcessDirect. Fields: address (required), receiverName.',
  },
  end: {
    none: 'Plain end event. For HTTPS/SOAP senders the current message is returned to the caller.',
    http: 'Send the final message one-way from the end event to an HTTP endpoint. Same fields as the http_call step.',
    processdirect: 'Send the final message one-way to another iFlow through ProcessDirect. Fields: address (required), receiverName.',
  },
};
