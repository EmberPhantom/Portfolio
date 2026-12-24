import { ImageResponse } from 'next/og';
import { profile } from '@/data/profile';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt =
  'Pranay Chandra: AI Engineer, Backend Engineer & Founder';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#0c0c0d',
          color: '#f3f3f0',
          padding: '64px 72px',
          fontFamily: 'sans-serif',
          borderTop: '4px solid #ff4a1c',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '20px',
            color: 'rgba(243,243,240,0.6)',
          }}
        >
          <span style={{ color: '#f3f3f0' }}>{profile.name}</span>
          <span>Visakhapatnam, IN</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            style={{
              fontSize: '76px',
              fontWeight: 800,
              lineHeight: 0.92,
              letterSpacing: '-0.03em',
              maxWidth: '920px',
            }}
          >
            AI Engineer, Backend Engineer &amp; Founder
          </div>
          <div
            style={{
              fontSize: '26px',
              color: 'rgba(243,243,240,0.72)',
              maxWidth: '800px',
              lineHeight: 1.35,
            }}
          >
            Voice agent orchestration, sandboxed AI security tools, and real-time backend systems.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(243,243,240,0.2)',
            paddingTop: '24px',
            fontSize: '18px',
            color: 'rgba(243,243,240,0.58)',
          }}
        >
          <span>OBI / SkillSentry / Cymatic / HealthX</span>
          <span style={{ color: '#ff730f' }}>pranaychandra.dev</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
