import React from 'react';

export default function UploadFeedback({ state }) {
  if (!state) return null;
  if (state === 'busy') return <p role="status" className="mt-2 text-xs text-discovery-status">Uploading…</p>;
  return <p role="alert" className="mt-2 text-sm text-discovery-amber">Upload failed. Check your connection and tap the upload area to select the same file or another one. If it keeps failing, try later. Your other entries are still here.</p>;
}