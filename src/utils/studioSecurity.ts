import { StudioRedirect } from '../types';

/**
 * Strips potentially dangerous HTML/JS patterns from CMS text inputs.
 */
export function sanitizeCmsText(input: string): string {
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/\son\w+\s*=\s*(['"]).*?\1/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/data:text\/html/gi, '');
}

/**
 * Validates URLs for CMS links and navigation menus.
 * Rejects javascript:, vbscript:, and data:text/html schemes.
 */
export function isSafeCmsUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) return true;
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('data:text/html')
  ) {
    return false;
  }
  return (
    lower.startsWith('https://') ||
    lower.startsWith('http://') ||
    lower.startsWith('tel:') ||
    lower.startsWith('mailto:')
  );
}

/**
 * Prevents self-redirects and multi-hop redirect loops/chains.
 */
export function validateRedirectNoLoop(
  fromPath: string,
  toPath: string,
  existing: StudioRedirect[]
): { valid: boolean; reason?: string } {
  const normFrom = fromPath.trim().toLowerCase();
  const normTo = toPath.trim().toLowerCase();
  if (!normFrom || !normTo) {
    return { valid: false, reason: 'Both source and destination paths are required.' };
  }
  if (normFrom === normTo) {
    return { valid: false, reason: 'Self-redirect loop is not allowed.' };
  }

  // Check if target redirects back to source (direct or indirect cycle)
  const visited = new Set<string>([normFrom]);
  let cursor = normTo;
  for (let i = 0; i < 10; i++) {
    if (visited.has(cursor)) {
      return { valid: false, reason: 'Redirect creates a loop with existing rules.' };
    }
    visited.add(cursor);
    const next = existing.find((r) => r.active && r.fromPath.toLowerCase() === cursor);
    if (!next) break;
    cursor = next.toPath.toLowerCase();
  }

  return { valid: true };
}

export type CmsPermissionRole =
  | 'owner'
  | 'content_manager'
  | 'content_editor'
  | 'translator'
  | 'media_manager'
  | 'seo_manager';

export function canCmsRolePublish(role: CmsPermissionRole): boolean {
  return role === 'owner' || role === 'content_manager';
}
