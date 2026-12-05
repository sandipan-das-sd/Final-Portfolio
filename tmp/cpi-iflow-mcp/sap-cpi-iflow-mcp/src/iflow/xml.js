// Small XML helpers used by the iFlow generator.

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// One <ifl:property> entry. Empty values are written as <value/> like the SAP designer does.
export function prop(key, value, indent = '                ') {
  const v = value === undefined || value === null || value === '' ? '<value/>' : `<value>${esc(value)}</value>`;
  return `${indent}<ifl:property>\n${indent}    <key>${esc(key)}</key>\n${indent}    ${v}\n${indent}</ifl:property>`;
}

// <bpmn2:extensionElements> block from an ordered list of [key, value] pairs.
export function ext(pairs, indent = '            ') {
  if (!pairs || pairs.length === 0) return `${indent}<bpmn2:extensionElements/>`;
  const inner = pairs.map(([k, v]) => prop(k, v, indent + '    ')).join('\n');
  return `${indent}<bpmn2:extensionElements>\n${inner}\n${indent}</bpmn2:extensionElements>`;
}

// Content Modifier header/property table. SAP stores it as an XML string inside the property
// value, so cell values are escaped here and the whole string is escaped again by prop().
export function cmTable(rows) {
  if (!rows || rows.length === 0) return '';
  return rows
    .map((r) => {
      const cells = [
        ['Action', r.action || 'Create'],
        ['Type', r.type || 'constant'],
        ['Value', r.action === 'Delete' ? '' : r.value ?? ''],
        ['Default', r.default ?? ''],
        ['Name', r.name],
        ['Datatype', r.datatype ?? ''],
      ];
      return '<row>' + cells.map(([id, v]) => `<cell id='${id}'>${esc(v)}</cell>`).join('') + '</row>';
    })
    .join('');
}
