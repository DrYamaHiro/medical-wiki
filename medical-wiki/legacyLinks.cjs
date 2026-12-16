// Normalize legacy Markdown destinations before Docusaurus resolves links.
// Keep the original SOAP text, external URLs and explicit MDX links intact.
const fs = require('node:fs');
const path = require('node:path');
const docs = path.join(__dirname, 'docs');
const folders = new Map(fs.readdirSync(docs).map(name => [name.toLowerCase(), name]));

function destination(url) {
  if (url === './800-Drug-Reference') return '/medical-wiki/docs/drug-reference';
  const drug = url.match(/^\/medical-wiki\/drug-reference\/(rx-[\w-]+)$/);
  if (drug) return '/medical-wiki/docs/Drug-Reference/' + drug[1];
  const numbered = url.match(/^(?:\/medical-wiki\/docs\/|(?:\.\.?\/)+)(\d{3}-[\w-]+)\/([\w-]+(?:\/[\w-]+)*)$/);
  if (!numbered) return url;
  const folder = folders.get(numbered[1].toLowerCase());
  if (!folder) return url;
  const slug = numbered[2];
  const file = slug === 'overview-booster' ? '00-overview-booster' : slug;
  if (!fs.existsSync(path.join(docs, folder, file + '.mdx'))) return url;
  return '/medical-wiki/docs/' + folder.slice(4) + '/' + slug;
}

module.exports = function legacyLinks() {
  return function visit(node) {
    if (node.type === 'link') node.url = destination(node.url);
    if (node.children) node.children.forEach(visit);
  };
};
