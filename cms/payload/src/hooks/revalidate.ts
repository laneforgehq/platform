// Collection hooks that tell the web app to revalidate a tenant's cached content after an edit,
// so changes appear with no deploy. Fail-safe: if the web app is unreachable (e.g. during seed or
// migrate) the write still succeeds — revalidation is best-effort, logged, and time-bounded so a
// hung web app can't block the Payload write path.
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, Payload } from 'payload';

// Mirrors apps/web's revalidate contract across the HTTP boundary.
const REVALIDATE_HEADER = 'x-revalidate-secret';
const REVALIDATE_PATH = '/api/revalidate';
const REVALIDATE_TIMEOUT_MS = 2000;

type RevalidateBody =
  { scope: 'page'; tenantId: string; path: string } | { scope: 'nav'; tenantId: string };

async function postRevalidate(payload: Payload, body: RevalidateBody): Promise<void> {
  const url = process.env.WEB_APP_URL;
  const secret = process.env.REVALIDATE_SECRET;
  if (!url || !secret) {
    payload.logger.warn(
      `Revalidate skipped for '${body.tenantId}': WEB_APP_URL/REVALIDATE_SECRET not set.`,
    );
    return;
  }
  try {
    const res = await fetch(`${url}${REVALIDATE_PATH}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', [REVALIDATE_HEADER]: secret },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(REVALIDATE_TIMEOUT_MS),
    });
    if (!res.ok) payload.logger.warn(`Revalidate failed (${res.status}) for '${body.tenantId}'.`);
  } catch (error) {
    payload.logger.warn(`Revalidate errored for '${body.tenantId}': ${String(error)}`);
  }
}

function pageBody(doc: unknown): RevalidateBody | null {
  if (doc && typeof doc === 'object') {
    const d = doc as { tenantId?: unknown; path?: unknown };
    if (typeof d.tenantId === 'string' && typeof d.path === 'string') {
      return { scope: 'page', tenantId: d.tenantId, path: d.path };
    }
  }
  return null;
}

function navBody(doc: unknown): RevalidateBody | null {
  if (doc && typeof doc === 'object') {
    const d = doc as { tenantId?: unknown };
    if (typeof d.tenantId === 'string') return { scope: 'nav', tenantId: d.tenantId };
  }
  return null;
}

/** Build the afterChange/afterDelete pair for a collection from its doc→body mapper. */
function revalidateHooks(toBody: (doc: unknown) => RevalidateBody | null): {
  afterChange: CollectionAfterChangeHook;
  afterDelete: CollectionAfterDeleteHook;
} {
  return {
    afterChange: async ({ doc, previousDoc, req }) => {
      const body = toBody(doc);
      if (body) await postRevalidate(req.payload, body);
      // On a page rename, also bust the old path so its stale cache entry doesn't linger.
      const prev = toBody(previousDoc);
      if (body?.scope === 'page' && prev?.scope === 'page' && prev.path !== body.path) {
        await postRevalidate(req.payload, prev);
      }
      return doc;
    },
    afterDelete: async ({ doc, req }) => {
      const body = toBody(doc);
      if (body) await postRevalidate(req.payload, body);
    },
  };
}

export const pageRevalidateHooks = revalidateHooks(pageBody);
export const navRevalidateHooks = revalidateHooks(navBody);
