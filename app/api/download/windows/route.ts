import { NextResponse } from 'next/server';

const DEFAULT_WINDOWS_INSTALLER_URL =
  'https://github.com/ianujvarshney/Codia/releases/download/v1.0.0/Codia-Setup-1.0.0.exe';

export async function GET() {
  const target =
    (process.env.WINDOWS_INSTALLER_URL || process.env.NEXT_PUBLIC_WINDOWS_DOWNLOAD_URL || '').trim() ||
    DEFAULT_WINDOWS_INSTALLER_URL;

  return NextResponse.redirect(target, { status: 307 });
}
