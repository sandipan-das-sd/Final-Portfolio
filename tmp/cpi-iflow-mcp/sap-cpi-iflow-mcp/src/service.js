// Workflows that combine the generator with the CPI client.
import { buildIflowZip, filesToZip, zipToFiles, isTextPath } from './iflow/generator.js';

export function runtimePathFor(start) {
  if (start.type === 'https') return `/http${start.path.startsWith('/') ? '' : '/'}${start.path}`;
  if (start.type === 'soap') return `/cxf${start.path.startsWith('/') ? '' : '/'}${start.path}`;
  return null;
}

export class IflowService {
  constructor(client, config) {
    this.client = client;
    this.config = config;
  }

  async ensurePackage(packageId, packageName) {
    if (await this.client.packageExists(packageId)) return { packageId, created: false };
    await this.client.createPackage({ id: packageId, name: packageName || packageId });
    return { packageId, created: true };
  }

  // Generate an iFlow from a spec, upload it, and optionally deploy and wait for the result.
  async createFromSpec(spec, { packageId, packageName, overwrite = false, deploy = true, wait = true }) {
    const pkg = packageId || this.config.defaultPackage;
    if (!pkg) throw new Error('packageId is required (or set CPI_DEFAULT_PACKAGE).');

    const built = await buildIflowZip(spec);
    const s = built.spec;
    const steps = [];

    const pkgResult = await this.ensurePackage(pkg, packageName);
    steps.push(pkgResult.created ? `Created package ${pkg}` : `Using package ${pkg}`);

    const existing = await this.client.getIflow(s.id);
    if (existing) {
      if (!overwrite) {
        throw new Error(
          `iFlow "${s.id}" already exists in package "${existing.packageId}". Pass overwrite=true to replace its content, or choose another id.`
        );
      }
      await this.client.updateIflow({ id: s.id, name: s.name, zip: built.zip });
      steps.push(`Replaced content of existing iFlow ${s.id}`);
    } else {
      await this.client.createIflow({ id: s.id, name: s.name, packageId: pkg, zip: built.zip });
      steps.push(`Created iFlow ${s.id}`);
    }

    const result = {
      iflowId: s.id,
      name: s.name,
      packageId: existing?.packageId || pkg,
      steps,
      runtimePath: runtimePathFor(s.start),
      files: Object.keys(built.files),
    };

    if (deploy) {
      result.deployTaskId = await this.client.deploy(s.id);
      steps.push('Deployment started');
      if (wait) {
        result.deployment = await this.client.waitForDeploy(s.id);
        steps.push(`Deployment status: ${result.deployment.status}${result.deployment.timedOut ? ' (still running)' : ''}`);
      }
    }
    if (result.runtimePath && this.config.flow) result.testUrl = `${this.config.flow.url}${result.runtimePath}`;
    return result;
  }

  async preview(spec) {
    const built = await buildIflowZip(spec);
    return { files: built.files, iflowPath: built.iflowPath, zipBytes: built.zip.length, runtimePath: runtimePathFor(built.spec.start) };
  }

  // Download the iFlow and return its text files (binary files are listed by name only).
  async readIflow(id, { includeAll = false } = {}) {
    const meta = await this.client.getIflow(id);
    if (!meta) throw new Error(`iFlow "${id}" not found.`);
    const files = await zipToFiles(await this.client.downloadIflow(id));
    const out = {};
    const binary = [];
    for (const [path, buf] of Object.entries(files)) {
      if (!isTextPath(path)) binary.push(path);
      else if (includeAll || path.endsWith('.iflw') || path.includes('/script/') || path.endsWith('.prop')) out[path] = buf.toString('utf8');
    }
    return { ...meta, files: out, otherFiles: Object.keys(files).filter((p) => !(p in out)), binaryFiles: binary };
  }

  // Replace, add or delete individual files inside an existing iFlow and upload it again.
  async editFiles(id, changes, { deploy = false, wait = true } = {}) {
    const meta = await this.client.getIflow(id);
    if (!meta) throw new Error(`iFlow "${id}" not found.`);
    const files = await zipToFiles(await this.client.downloadIflow(id));
    const done = [];
    for (const c of changes) {
      const path = c.path.replace(/^\/+/, '');
      if (c.delete) {
        delete files[path];
        done.push(`deleted ${path}`);
      } else {
        done.push(`${path in files ? 'updated' : 'added'} ${path}`);
        files[path] = Buffer.from(c.content ?? '', 'utf8');
      }
    }
    await this.client.updateIflow({ id, name: meta.name, zip: await filesToZip(files) });
    const result = { iflowId: id, changes: done };
    if (deploy) {
      result.deployTaskId = await this.client.deploy(id);
      if (wait) result.deployment = await this.client.waitForDeploy(id);
    }
    return result;
  }
}
