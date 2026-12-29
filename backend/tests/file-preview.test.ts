import test from 'node:test';
import assert from 'node:assert/strict';
import { previewType } from '../src/file-preview.js';
import { previewType as clientPreviewType } from '../../frontend/lib/file-preview.js';
test('supported previews work with MIME types and generic file metadata',()=>{
 for(const fn of [previewType,clientPreviewType]){
  assert.equal(fn('xray.JPG','application/octet-stream'),'image/jpeg');
  assert.equal(fn('scan','image/png'),'image/png');
  assert.equal(fn('report.PDF',''),'application/pdf');
  assert.equal(fn('photo.webp','image/webp'),'image/webp');
  assert.equal(fn('scan.dcm','application/dicom'),null);
  assert.equal(fn('notes.txt','text/plain'),null);
 }
});
