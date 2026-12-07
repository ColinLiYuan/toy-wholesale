import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

/**
 * 按 slug 清理详情页 ISR 缓存（按需失效）
 *
 * POST /api/revalidate
 * Content-Type: application/json
 * Body:
 * {
 *   "secret": "<Vercel 环境变量 REVALIDATE_SECRET 的值>",
 *   "type": "blog" | "product",
 *   "slug": "文章或产品的 slug（产品为全路径，如 anal-toys/butt-plugs/the-vixen）"
 * }
 *
 * 成功: { "ok": true, "revalidated": "/blog/xxx" }
 * 失败: 401 密钥错误 / 400 缺 slug
 *
 * 注意：调用方（管理后台发布/更新/删除内容后）应传这个接口立即刷新对应详情页，
 * 否则详情页按各自 revalidate 周期（2 周）才会自然更新。
 */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));

  const secret = typeof body.secret === 'string' ? body.secret : '';
  if (!secret || secret !== (process.env.REVALIDATE_SECRET || '')) {
    return NextResponse.json({ ok: false, message: 'Invalid secret' }, { status: 401 });
  }

  const type = body.type;
  const slug = String(body.slug || '').trim();
  if (!slug) {
    return NextResponse.json({ ok: false, message: 'slug is required' }, { status: 400 });
  }
  if (type !== 'blog' && type !== 'product') {
    return NextResponse.json({ ok: false, message: 'type must be "blog" or "product"' }, { status: 400 });
  }

  const path = type === 'blog' ? `/blog/${slug}` : `/products/${slug}`;
  try {
    revalidatePath(path);
    return NextResponse.json({ ok: true, revalidated: path });
  } catch (e: any) {
    return NextResponse.json({ ok: false, message: e?.message || 'revalidate failed' }, { status: 500 });
  }
}
