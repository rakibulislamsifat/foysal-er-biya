import { ImageResponse } from '@vercel/og';

const FONT_URL =
  'https://cdn.jsdelivr.net/gh/googlefonts/noto-fonts@main/hinted/ttf/NotoSansBengali/NotoSansBengali-Regular.ttf';

// Plain VDOM helper so api/og.ts needs zero JSX compilation
const h = (
  type: string,
  style: Record<string, unknown>,
  children: unknown,
) => ({
  type,
  props: { style, children },
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const name = (searchParams.get('name') || 'শুভাকাঙ্ক্ষী').slice(0, 50);
  const msg = (
    searchParams.get('msg') ||
    'বারাকাল্লাহু লাকুমা ওয়া বারাকা আলাইকুমা! নতুন জীবনের জন্য অনেক দোয়া ও ভালোবাসা রইল।'
  ).slice(0, 180);

  let fontData: ArrayBuffer | null = null;
  try {
    const fontRes = await fetch(FONT_URL);
    if (fontRes.ok) {
      fontData = await fontRes.arrayBuffer();
    }
  } catch {
    // fallback if font fetch fails
  }

  const element = h(
    'div',
    {
      width: '1200px',
      height: '630px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background:
        'radial-gradient(circle at 50% 25%, #741227 0%, #430816 55%, #1B0207 100%)',
      padding: '32px',
      fontFamily: fontData ? '"Noto Sans Bengali", sans-serif' : 'sans-serif',
    },
    h(
      'div',
      {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        height: '100%',
        border: '3px solid rgba(252, 211, 77, 0.7)',
        borderRadius: '28px',
        padding: '32px 56px',
        background: 'rgba(25, 2, 7, 0.35)',
      },
      [
        h(
          'div',
          {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          },
          [
            h(
              'div',
              { fontSize: '22px', color: '#FDE68A', fontWeight: 600 },
              'বিসমিল্লাহির রাহমানির রাহিম',
            ),
            h(
              'div',
              {
                fontSize: '42px',
                color: '#FFF8EB',
                fontWeight: 700,
                marginTop: '8px',
              },
              'ফয়সালের শুভ বিবাহ',
            ),
          ],
        ),
        h(
          'div',
          {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            padding: '28px 40px',
            borderRadius: '20px',
            border: '1.5px solid rgba(252, 211, 77, 0.35)',
            background: 'rgba(25, 2, 7, 0.6)',
            textAlign: 'center',
          },
          h(
            'div',
            { fontSize: '28px', lineHeight: 1.5, color: '#FFF7E6' },
            `“${msg}”`,
          ),
        ),
        h(
          'div',
          {
            display: 'flex',
            width: '100%',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '22px',
            color: '#FCD34D',
          },
          [
            h('div', {}, `— দোয়া ও ভালোবাসায়, ${name}`),
            h(
              'div',
              { color: 'rgba(253, 230, 138, 0.7)', fontSize: '18px' },
              'foysal-er-biya.vercel.app',
            ),
          ],
        ),
      ],
    ),
  );

  return new ImageResponse(element as unknown as React.ReactElement, {
    width: 1200,
    height: 630,
    fonts: fontData
      ? [
          {
            name: 'Noto Sans Bengali',
            data: fontData,
            style: 'normal',
            weight: 400,
          },
        ]
      : [],
  });
}
