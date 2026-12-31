import { NextResponse, type NextRequest } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { createClient } from '@/lib/supabase/server';

interface QuickAction {
  label: string;
  href: string;
}

function inferQuickActions(text: string, lang: 'vi' | 'en'): QuickAction[] {
  const lower = text.toLowerCase();
  const actions: QuickAction[] = [];

  if (lower.includes('cv') || lower.includes('resume') || lower.includes('hồ sơ')) {
    actions.push({
      label: lang === 'vi' ? 'Xem & Tải CV' : 'Preview & Download CV',
      href: '/cv',
    });
  }
  if (lower.includes('dự án') || lower.includes('project')) {
    actions.push({
      label: lang === 'vi' ? 'Xem các Dự án' : 'Explore Projects',
      href: '/projects',
    });
  }
  if (
    lower.includes('liên hệ') ||
    lower.includes('contact') ||
    lower.includes('email') ||
    lower.includes('sđt') ||
    lower.includes('phone')
  ) {
    actions.push({
      label: lang === 'vi' ? 'Mục Liên hệ' : 'Contact Form',
      href: '/#contact',
    });
  }
  if (lower.includes('blog') || lower.includes('bài viết')) {
    actions.push({
      label: lang === 'vi' ? 'Đọc Blog' : 'Read Blog',
      href: '/blog',
    });
  }
  if (
    lower.includes('nhạc') ||
    lower.includes('spotify') ||
    lower.includes('chill') ||
    lower.includes('giải trí')
  ) {
    actions.push({
      label: lang === 'vi' ? 'Phòng Chill & Spotify' : 'Chill & Spotify Lounge',
      href: '/entertainment',
    });
  }

  return actions.slice(0, 3);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const message = String(body?.message || '').trim();
    const lang: 'vi' | 'en' = body?.lang === 'en' ? 'en' : 'vi';
    const previousInteractionId: string | undefined =
      typeof body?.previousInteractionId === 'string' &&
      body.previousInteractionId.length > 0
        ? body.previousInteractionId
        : undefined;

    if (!message) {
      return NextResponse.json({ error: 'Empty message' }, { status: 400 });
    }

    // Load live portfolio context from Supabase
    const supabase = await createClient();
    const [settingsRes, skillsRes, projectsRes, certsRes, postsRes] =
      await Promise.all([
        supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
        supabase.from('skills').select('name, level, years').order('level', { ascending: false }),
        supabase
          .from('projects')
          .select('slug, title_vi, title_en, summary_vi, summary_en, tech_stack')
          .eq('is_published', true),
        supabase
          .from('certificates')
          .select('title_vi, title_en, issuer_vi, issuer_en, issue_date'),
        supabase
          .from('blog_posts')
          .select('slug, title_vi, title_en')
          .eq('is_published', true)
          .limit(5),
      ]);

    const s = settingsRes.data;
    const skills = skillsRes.data || [];
    const projects = projectsRes.data || [];
    const certs = certsRes.data || [];
    const posts = postsRes.data || [];

    const actions = inferQuickActions(message, lang);
    const geminiKey = process.env.GEMINI_API_KEY?.trim();

    // If GEMINI_API_KEY is configured, call Gemini Interactions API (gemini-helium)
    // with resilient fallback when running behind proxies like Netlify AI Gateway
    if (geminiKey) {
      const systemPrompt = `You are the official AI Portfolio Assistant for ${
        s?.owner_name_en || 'Minh Hieu Pham'
      } (${s?.owner_name_vi || 'Phạm Minh Hiếu'}).
Respond concisely, warmly, and accurately in the same language the user writes in (default to ${
        lang === 'vi' ? 'Vietnamese' : 'English'
      }). Use clean Markdown bullet points when helpful.

Live Profile Facts from Supabase:
- Name: ${s?.owner_name_vi} / ${s?.owner_name_en}
- Role: ${s?.headline_vi} / ${s?.headline_en}
- Location: ${s?.location_vi} (${s?.location_en})
- Email: ${s?.email} | Phone: ${s?.phone}
- Bio (VI): ${s?.about_vi}
- Bio (EN): ${s?.about_en}
- Top Skills: ${skills.map((k) => `${k.name} (${k.years || 2}y)`).join(', ')}
- Featured Projects: ${projects
        .map(
          (p) =>
            `${p.title_vi} / ${p.title_en} [${(p.tech_stack || []).join(', ')}] — ${p.summary_vi}`
        )
        .join(' | ')}
- Certificates: ${certs.map((c) => `${c.title_vi} (${c.issuer_vi})`).join(' | ')}
- Recent Blog Posts: ${posts.map((b) => b.title_vi).join(' | ')}
- Site Routes: /projects (Projects), /cv (Preview & Download CV), /blog (Articles), /entertainment (Spotify + Pomodoro + Ambient Lounge), /#contact (Contact form).`;

      const ai = new GoogleGenAI({ apiKey: geminiKey });

      try {
        const interaction = await ai.interactions.create({
          model: 'gemini-helium',
          system_instruction: systemPrompt,
          input: message,
          ...(previousInteractionId
            ? { previous_interaction_id: previousInteractionId }
            : {}),
        });

        if (interaction.output_text) {
          return NextResponse.json({
            reply: interaction.output_text,
            interactionId: interaction.id,
            mode: 'gemini',
            actions:
              actions.length > 0
                ? actions
                : inferQuickActions(interaction.output_text, lang),
          });
        }
      } catch {
        try {
          const gen = await ai.models.generateContent({
            model: 'gemini-helium',
            contents: message,
            config: { systemInstruction: systemPrompt },
          });
          if (gen.text) {
            return NextResponse.json({
              reply: gen.text,
              mode: 'gemini',
              actions:
                actions.length > 0
                  ? actions
                  : inferQuickActions(gen.text, lang),
            });
          }
        } catch {
          // Fall through cleanly to live Supabase knowledge responder below
        }
      }
    }

    // Smart Live-Supabase Fallback Responder when GEMINI_API_KEY is not yet set
    const q = message.toLowerCase();
    let fallbackReply = '';

    if (q.includes('kỹ năng') || q.includes('skill') || q.includes('công nghệ') || q.includes('tech')) {
      const topSkills = skills.slice(0, 8).map((k) => `**${k.name}**`).join(', ');
      fallbackReply =
        lang === 'vi'
          ? `**Phạm Minh Hiếu** làm việc chuyên sâu với các công nghệ: ${topSkills}.\n\nBạn có thể xem chi tiết từng nhóm kỹ năng ngay trên trang chủ hoặc trong trang **CV**!`
          : `**Minh Hieu Pham** specializes in: ${topSkills}.\n\nYou can explore all categorized skills on the homepage or inside the **CV** page!`;
    } else if (q.includes('dự án') || q.includes('project')) {
      const list = projects
        .slice(0, 3)
        .map(
          (p) =>
            `- **${lang === 'vi' ? p.title_vi : p.title_en || p.title_vi}**: ${
              lang === 'vi' ? p.summary_vi : p.summary_en || p.summary_vi
            }`
        )
        .join('\n');
      fallbackReply =
        lang === 'vi'
          ? `Dưới đây là các dự án tiêu biểu của Hiếu trực tiếp từ cơ sở dữ liệu Supabase:\n\n${list}`
          : `Here are Minh Hieu's featured projects loaded live from Supabase:\n\n${list}`;
    } else if (q.includes('cv') || q.includes('resume') || q.includes('tải')) {
      fallbackReply =
        lang === 'vi'
          ? `Bạn có thể **xem trước trực tuyến** hoặc **tải xuống file PDF CV** (cả bản Tiếng Việt & Tiếng Anh) tại trang **/cv** mà không cần đăng nhập!`
          : `You can **preview online** or **download the PDF CV** (both Vietnamese & English versions) on the **/cv** page without signing in!`;
    } else if (q.includes('liên hệ') || q.includes('contact') || q.includes('email') || q.includes('điện thoại') || q.includes('phone')) {
      fallbackReply =
        lang === 'vi'
          ? `Bạn có thể liên hệ trực tiếp với **${s?.owner_name_vi || 'Phạm Minh Hiếu'}** qua:\n- **Email**: ${s?.email}\n- **Điện thoại**: ${s?.phone}\n- **Địa điểm**: ${s?.location_vi}\n\nHoặc điền biểu mẫu ở mục **Liên hệ** bên dưới!`
          : `You can reach **${s?.owner_name_en || 'Minh Hieu Pham'}** directly via:\n- **Email**: ${s?.email}\n- **Phone**: ${s?.phone}\n- **Location**: ${s?.location_en}\n\nOr send a message directly through the **Contact** form!`;
    } else {
      fallbackReply =
        lang === 'vi'
          ? `Xin chào! Mình là trợ lý hồ sơ của **${s?.owner_name_vi || 'Phạm Minh Hiếu'}** (${s?.headline_vi}) tại **${s?.location_vi}**.\n\nHiện tại mình đang trả lời trực tiếp từ dữ liệu **Supabase** (khi bổ sung \`GEMINI_API_KEY\`, mình sẽ tự động nâng cấp lên mô hình **Gemini Helium** hội thoại tự do). Bạn hãy thử hỏi về **Kỹ năng**, **Dự án**, **Tải CV** hoặc **Liên hệ** nhé!`
          : `Hello! I am the portfolio assistant for **${s?.owner_name_en || 'Minh Hieu Pham'}** (${s?.headline_en}) based in **${s?.location_en}**.\n\nI am currently answering directly from live **Supabase** profile data (add \`GEMINI_API_KEY\` anytime to unlock full **Gemini Helium** conversational AI). Try asking about **Skills**, **Projects**, **CV**, or **Contact**!`;
    }

    return NextResponse.json({
      reply: fallbackReply,
      mode: 'supabase-smart',
      actions:
        actions.length > 0
          ? actions
          : [
              {
                label: lang === 'vi' ? 'Xem Dự án' : 'Projects',
                href: '/projects',
              },
              { label: lang === 'vi' ? 'Xem & Tải CV' : 'CV', href: '/cv' },
              {
                label: lang === 'vi' ? 'Liên hệ' : 'Contact',
                href: '/#contact',
              },
            ],
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : 'Chatbot encountered an error.',
      },
      { status: 500 }
    );
  }
}
