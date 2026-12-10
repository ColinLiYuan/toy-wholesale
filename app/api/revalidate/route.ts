import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

/**
 * 按路径清除详情页 ISR 缓存（无鉴权，GET）
 *
 * GET /api/revalidate?path=/blog/xxx
 * GET /api/revalidate?path=/products/xxx（产品传全路径 slug）
 *
 * 成功: { "ok": true, "revalidated": "/blog/xxx" }
 * 失败: 400 缺 path 或非法路径 / 500 服务异常
 *
 * 注意：无鉴权，任何知道地址的人都能触发回源（可能带来少量构建成本）；
 * 若担心滥用，可在 Vercel/网关层限制来源 IP。
 */
export async function GET(request: NextRequest) {
  const path = request.nextUrl.searchParams.get('path') || '';
  if (!path || !path.startsWith('/')) {
    return NextResponse.json({ ok: false, message: 'path is required (must start with /)' }, { status: 400 });
  }
  try {
    revalidatePath(path);
    return NextResponse.json({ ok: true, revalidated: path });
  } catch (e: any) {
    return NextResponse.json({ ok: false, message: e?.message || 'revalidate failed' }, { status: 500 });
  }
}
