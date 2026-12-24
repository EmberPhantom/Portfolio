import { ImageResponse } from 'next/og';
import { PROJECTS, getProjectBySlug } from '@/data/projects';

export const alt = 'Pranay Chandra / Systems Monograph';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  const index = project?.index ?? '00';
  const title = project?.title ?? 'Systems Monograph';
  const tagline =
    project?.tagline ??
    'Engineering intelligent systems, backend infrastructure, and developer tools.';
  const category = project?.categoryLabel ?? 'Systems';
  const statusLabel = project?.statusLabel ?? 'Monograph';
  const footerMeta = project?.organization ?? category;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#0D0D0C',
          color: '#F2EFE9',
          padding: '64px 72px',
          border: '1px solid #262520',
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '4px',
            backgroundColor: '#E5B84B',
          }}
        />

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              fontSize: 20,
              color: '#B6B1A6',
              letterSpacing: '0.02em',
            }}
          >
            <svg width="22" height="22" viewBox="0 0 16 16" fill="none">
              <path
                d="M2 11L6.5 5H10.5"
                stroke="#E5B84B"
                strokeWidth="1.75"
                strokeLinecap="square"
              />
              <path
                d="M5.5 11H9.5L14 5"
                stroke="#F2EFE9"
                strokeWidth="1.75"
                strokeLinecap="square"
              />
            </svg>
            <span style={{ color: '#F2EFE9', fontWeight: 600 }}>
              Pranay Chandra
            </span>
            <span style={{ color: '#8E897E' }}>/</span>
            <span style={{ color: '#8E897E' }}>Systems Monograph</span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#141412',
              border: '1px solid #262520',
              borderRadius: '2px',
              padding: '8px 16px',
              fontSize: 16,
              color: '#E5B84B',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}
          >
            {statusLabel}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            maxWidth: '980px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              fontSize: 20,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            <span style={{ color: '#E5B84B', fontWeight: 600 }}>{index}</span>
            <span style={{ color: '#8E897E' }}>/</span>
            <span style={{ color: '#8E897E' }}>{category}</span>
          </div>

          <div
            style={{
              fontSize: 78,
              fontWeight: 700,
              lineHeight: 1.04,
              letterSpacing: '-0.03em',
              color: '#F2EFE9',
            }}
          >
            {title}
          </div>

          <div
            style={{
              fontSize: 28,
              lineHeight: 1.4,
              color: '#B6B1A6',
              maxWidth: '900px',
            }}
          >
            {tagline}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            paddingTop: '28px',
            borderTop: '1px solid #262520',
            fontSize: 18,
            color: '#8E897E',
          }}
        >
          <span>{`pranaychandra.dev/projects/${project?.slug ?? slug}`}</span>
          <span style={{ color: '#B6B1A6' }}>{footerMeta}</span>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
