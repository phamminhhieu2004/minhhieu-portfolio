import crypto from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

interface TelegramPayload {
  id: number | string;
  first_name?: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number | string;
  hash: string;
}

export async function POST(request: NextRequest) {
  try {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const adminClient = createAdminClient();

    if (!botToken || !adminClient) {
      return NextResponse.json(
        {
          error:
            'Cổng Telegram Login cần cấu hình TELEGRAM_BOT_TOKEN và SUPABASE_SECRET_KEY trong biến môi trường.',
          code: 'TELEGRAM_NOT_CONFIGURED',
        },
        { status: 503 }
      );
    }

    const payload = (await request.json()) as TelegramPayload;
    if (!payload?.id || !payload?.hash || !payload?.auth_date) {
      return NextResponse.json(
        { error: 'Thiếu dữ liệu xác thực từ Telegram.' },
        { status: 400 }
      );
    }

    const authDate = Number(payload.auth_date);
    const nowSec = Math.floor(Date.now() / 1000);
    if (!Number.isFinite(authDate) || Math.abs(nowSec - authDate) > 86400) {
      return NextResponse.json(
        { error: 'Phiên xác thực Telegram đã hết hạn.' },
        { status: 401 }
      );
    }

    const checkEntries = Object.entries(payload)
      .filter(([key, val]) => key !== 'hash' && val !== undefined && val !== null)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, val]) => `${key}=${val}`)
      .join('\n');

    const secretKey = crypto.createHash('sha256').update(botToken).digest();
    const expectedHash = crypto
      .createHmac('sha256', secretKey)
      .update(checkEntries)
      .digest('hex');

    const expectedBuf = Buffer.from(expectedHash, 'hex');
    const actualBuf = Buffer.from(String(payload.hash), 'hex');
    if (
      expectedBuf.length !== actualBuf.length ||
      !crypto.timingSafeEqual(expectedBuf, actualBuf)
    ) {
      return NextResponse.json(
        { error: 'Chữ ký Telegram không hợp lệ.' },
        { status: 401 }
      );
    }

    const telegramId = String(payload.id);
    const syntheticEmail = `tg_${telegramId}@telegram.minhhieu.local`;
    const fullName =
      [payload.first_name, payload.last_name].filter(Boolean).join(' ') ||
      payload.username ||
      `Telegram #${telegramId}`;

    // Ensure user exists in Supabase Auth
    await adminClient.auth.admin.createUser({
      email: syntheticEmail,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
        avatar_url: payload.photo_url || null,
        telegram_id: telegramId,
        telegram_username: payload.username || null,
      },
    });

    // Generate magic link token hash to mint a first-class cookie session via @supabase/ssr
    const { data: linkData, error: linkError } =
      await adminClient.auth.admin.generateLink({
        type: 'magiclink',
        email: syntheticEmail,
      });

    const hashedToken = linkData?.properties?.hashed_token;
    if (linkError || !hashedToken) {
      return NextResponse.json(
        { error: linkError?.message || 'Không thể khởi tạo phiên Supabase.' },
        { status: 500 }
      );
    }

    const supabase = await createClient();
    const { error: verifyError } = await supabase.auth.verifyOtp({
      type: 'magiclink',
      token_hash: hashedToken,
    });

    if (verifyError) {
      return NextResponse.json(
        { error: verifyError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : 'Lỗi không xác định khi đăng nhập Telegram.',
      },
      { status: 500 }
    );
  }
}
