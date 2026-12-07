/** Explicit editorial preview is local-only; ordinary drafts stay private. */
export function isVisibleArticle(data: { status: string; localPreview?: boolean; editorApproved?: boolean; reviewReady?: boolean; factCheckStatus?: string; sourceReferences?: unknown[] }, local = false) {
  const ready = data.reviewReady === true && data.factCheckStatus === 'verified' && !!data.sourceReferences?.length;
  return data.status === 'published' || (local && (data.status === 'demo' || (data.status === 'draft' && data.localPreview === true && (data.editorApproved === true || ready))));
}
