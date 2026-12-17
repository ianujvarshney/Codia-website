import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const DEFAULT_OWNER = 'ianujvarshney';
const DEFAULT_REPO = 'Codia';
const DEFAULT_TAG = 'v1.0.0';
const DEFAULT_ASSET_ID = '895212246';

function githubHeaders(token: string, accept: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
    Accept: accept,
    'User-Agent': 'codia-website-download',
    'X-GitHub-Api-Version': '2022-11-28',
  };
}

async function resolveAssetId(
  owner: string,
  repo: string,
  tag: string,
  token: string,
): Promise<string> {
  const configuredAssetId = (process.env.GITHUB_RELEASE_ASSET_ID || '').trim();
  if (configuredAssetId) {
    return configuredAssetId;
  }

  const releaseUrl = `https://api.github.com/repos/${owner}/${repo}/releases/tags/${encodeURIComponent(tag)}`;
  const releaseRes = await fetch(releaseUrl, {
    headers: githubHeaders(token, 'application/vnd.github+json'),
    cache: 'no-store',
  });

  if (releaseRes.ok) {
    const release = (await releaseRes.json()) as {
      assets?: Array<{ id?: number | string; name?: string }>;
    };
    const exeAsset = release.assets?.find(
      (asset) => typeof asset?.name === 'string' && asset.name.toLowerCase().endsWith('.exe'),
    );
    if (exeAsset?.id !== undefined) {
      return String(exeAsset.id);
    }
  }

  return DEFAULT_ASSET_ID;
}

export async function GET() {
  const directUrl = (
    process.env.WINDOWS_INSTALLER_URL ||
    process.env.NEXT_PUBLIC_WINDOWS_DOWNLOAD_URL ||
    ''
  ).trim();

  if (directUrl) {
    return NextResponse.redirect(directUrl, {
      status: 307,
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  const token = (process.env.GITHUB_RELEASE_TOKEN || '').trim();
  if (!token) {
    return NextResponse.json(
      {
        error: {
          code: 'DOWNLOAD_SOURCE_NOT_CONFIGURED',
          message:
            'Installer download source is not configured. Set GITHUB_RELEASE_TOKEN or WINDOWS_INSTALLER_URL in environment variables.',
        },
      },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const owner = (process.env.GITHUB_RELEASE_OWNER || DEFAULT_OWNER).trim();
  const repo = (process.env.GITHUB_RELEASE_REPO || DEFAULT_REPO).trim();
  const tag = (process.env.GITHUB_RELEASE_TAG || DEFAULT_TAG).trim();

  try {
    const assetId = await resolveAssetId(owner, repo, tag, token);
    const assetUrl = `https://api.github.com/repos/${owner}/${repo}/releases/assets/${encodeURIComponent(assetId)}`;
    const assetRes = await fetch(assetUrl, {
      headers: githubHeaders(token, 'application/octet-stream'),
      redirect: 'manual',
      cache: 'no-store',
    });

    const signedLocation = assetRes.headers.get('location');
    if (signedLocation && signedLocation.startsWith('https://')) {
      return NextResponse.redirect(signedLocation, {
        status: 307,
        headers: { 'Cache-Control': 'no-store' },
      });
    }

    return NextResponse.json(
      {
        error: {
          code: 'RELEASE_ASSET_LOOKUP_FAILED',
          message: `Failed to obtain signed download URL (upstream status ${assetRes.status}).`,
        },
      },
      { status: 502, headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: {
          code: 'RELEASE_ASSET_LOOKUP_ERROR',
          message: error instanceof Error ? error.message : 'Unable to resolve release download URL.',
        },
      },
      { status: 502, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
