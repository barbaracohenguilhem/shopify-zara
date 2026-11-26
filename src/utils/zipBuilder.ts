import JSZip from 'jszip';

export interface ZipEntry {
  path: string;
  content: string | Uint8Array;
}

const FIXED_DATE = new Date(Date.UTC(2025, 0, 1, 0, 0, 0));

function buildArchive(entries: ZipEntry[]): JSZip {
  const zip = new JSZip();
  const createdDirs = new Set<string>();

  for (const entry of entries) {
    const cleanPath = entry.path.replace(/^\/+/, '').replace(/\\/g, '/');
    if (!cleanPath || cleanPath.includes('..')) {
      throw new Error(`Invalid archive entry path: ${entry.path}`);
    }

    const parts = cleanPath.split('/');
    let dirAccum = '';
    for (let i = 0; i < parts.length - 1; i++) {
      dirAccum += `${parts[i]}/`;
      if (!createdDirs.has(dirAccum)) {
        createdDirs.add(dirAccum);
        zip.file(dirAccum, '', {
          dir: true,
          date: FIXED_DATE,
          unixPermissions: '40755',
        });
      }
    }

    zip.file(cleanPath, entry.content, {
      createFolders: false,
      date: FIXED_DATE,
      unixPermissions: '100644',
    });
  }

  return zip;
}

export async function createZipBuffer(entries: ZipEntry[]): Promise<Buffer> {
  const zip = buildArchive(entries);
  const bytes = await zip.generateAsync({
    type: 'uint8array',
    platform: 'UNIX',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });
  return Buffer.from(bytes);
}

export async function createZipBlob(entries: ZipEntry[]): Promise<Blob> {
  const zip = buildArchive(entries);
  return zip.generateAsync({
    type: 'blob',
    mimeType: 'application/zip',
    platform: 'UNIX',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });
}
