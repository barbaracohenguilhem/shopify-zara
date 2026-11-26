import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import { generateShopifyLiquidThemeFiles } from './shopifyThemeGenerator';
import { createZipBuffer } from './zipBuilder';

test('generated Shopify OS 2.0 theme satisfies Shopify structural, Liquid, and JSON schema requirements', () => {
  const files = generateShopifyLiquidThemeFiles();
  const byPath = new Map(files.map((f) => [f.path, f]));

  // 1. Required core Shopify theme files
  const themeLiquid = byPath.get('layout/theme.liquid');
  assert.ok(themeLiquid, 'layout/theme.liquid must exist');
  assert.ok(themeLiquid.content.includes('{{ content_for_header }}'));
  assert.ok(themeLiquid.content.includes('{{ content_for_layout }}'));
  assert.ok(byPath.has('locales/en.default.json'), 'locales/en.default.json is mandatory in Shopify');
  assert.ok(byPath.has('locales/pt-BR.json'), 'locales/pt-BR.json must exist for b-dibody');
  assert.ok(byPath.has('config/settings_schema.json'));
  assert.ok(byPath.has('config/settings_data.json'));

  // 2. Every .json file parses strictly as valid JSON
  for (const file of files) {
    if (file.path.endsWith('.json')) {
      assert.doesNotThrow(() => JSON.parse(file.content), `Invalid JSON in ${file.path}`);
    }
    if (file.path.endsWith('.liquid')) {
      assert.ok(
        !/image_tag:[^}]*\|/.test(file.content),
        `Invalid inline pipe inside image_tag parameters in ${file.path}`,
      );
    }
  }

  // 3. Every section {% schema %} block parses as valid JSON and every template section type exists
  const sectionTypes = new Set<string>();
  for (const file of files) {
    if (file.path.startsWith('sections/') && file.path.endsWith('.liquid')) {
      const name = file.path.replace(/^sections\//, '').replace(/\.liquid$/, '');
      sectionTypes.add(name);
      const match = /\{%\s*schema\s*%\}([\s\S]*?)\{%\s*endschema\s*%\}/.exec(file.content);
      assert.ok(match, `Missing {% schema %} block in ${file.path}`);
      assert.doesNotThrow(() => JSON.parse(match[1]), `Invalid {% schema %} JSON in ${file.path}`);
    }
  }

  for (const file of files) {
    if (file.path.startsWith('templates/') && file.path.endsWith('.json')) {
      const tpl = JSON.parse(file.content) as { sections: Record<string, { type: string }> };
      for (const sec of Object.values(tpl.sections)) {
        assert.ok(
          sectionTypes.has(sec.type),
          `Template ${file.path} references missing section "${sec.type}"`,
        );
      }
    }
  }
});

test('createZipBuffer builds a standard UNIX PKZIP archive with layout/theme.liquid at the root', async () => {
  const files = generateShopifyLiquidThemeFiles();
  const zipBuffer = await createZipBuffer(files.map((f) => ({ path: f.path, content: f.content })));

  // Starts with Local File Header signature PK\x03\x04
  assert.equal(zipBuffer.readUInt32LE(0), 0x04034b50);

  // Round-trip inspect with JSZip
  const parsed = await JSZip.loadAsync(zipBuffer);
  assert.ok(parsed.files['layout/'], 'Explicit layout/ directory entry must exist');
  assert.ok(parsed.files['layout/theme.liquid'], 'layout/theme.liquid must exist at archive root');

  for (const file of files) {
    const entry = parsed.files[file.path];
    assert.ok(entry && !entry.dir, `Expected file entry ${file.path} at root of archive`);
    const extracted = await entry.async('string');
    assert.equal(extracted, file.content, `Content mismatch for ${file.path}`);
  }
});
