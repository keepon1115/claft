import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MobileContainer, Section } from '@/components/MobileContainer';
import { issues, getIssue, seasonThemes } from '@/lib/monthlyData';
import JournalCover from '@/components/monthly/JournalCover';
import JournalToc from '@/components/monthly/JournalToc';
import FeatureSection from '@/components/monthly/FeatureSection';
import ScrollAnimInit from '@/components/monthly/ScrollAnimInit';
import { BreadcrumbJsonLd } from '@/components/JsonLd';

interface Props {
  params: Promise<{ issue: string }>;
}

export function generateStaticParams() {
  return issues.map((i) => ({ issue: i.slug }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const issue = getIssue(params.issue);
  if (!issue) return {};
  return {
    title: `KEEPON JOURNAL ${issue.year}年${issue.month}月号 Vol.${issue.volume}`,
    description: issue.coverSubtitle ?? `KEEPON JOURNAL ${issue.year}年${issue.month}月号 Vol.${issue.volume}`,
  };
}

export default async function IssuePage(props: Props) {
  const params = await props.params;
  const issue = getIssue(params.issue);
  if (!issue) notFound();

  const theme = seasonThemes[issue.season];

  return (
    <>
      <BreadcrumbJsonLd trail={[['KEEPON JOURNAL', '/monthly'], [`${issue.year}年${issue.month}月号`, `/monthly/${issue.slug}`]]} />
    <MobileContainer>
      <ScrollAnimInit />

      <style dangerouslySetInnerHTML={{ __html: `
        .scroll-animate {
          opacity: 0;
          transform: translateY(24px);
          transition: opacity 0.7s ease, transform 0.7s ease;
        }
        .scroll-animate.animate-in {
          opacity: 1;
          transform: none;
        }
        html { scroll-behavior: smooth; }
      `}} />

      {/* ===== 表紙 ===== */}
      <Section className="scroll-animate" style={{ paddingBottom: '4px' }}>
        <JournalCover issue={issue} />
      </Section>

      {/* ===== 目次 ===== */}
      <Section className="scroll-animate" style={{ paddingTop: '4px', paddingBottom: '4px' }}>
        <JournalToc features={issue.features} featureColorOverrides={issue.featureColors} />
      </Section>

      {/* ===== 区切り ===== */}
      <div
        style={{ textAlign: 'center', margin: '4px 0 8px', color: 'var(--ink-400)', fontSize: '14px', letterSpacing: '0.3em' }}
        aria-hidden="true"
      >
        ✦ ✦ ✦
      </div>

      {/* ===== 各特集 ===== */}
      {issue.features.map((feature) => (
        <Section key={feature.id} style={{ paddingTop: '4px', paddingBottom: '4px' }}>
          <FeatureSection feature={feature} theme={theme} accentOverrides={issue.featureColors} videoUrl={issue.videoUrl} />
        </Section>
      ))}

      {/* ===== 編集後記 ===== */}
      <Section className="scroll-animate">
        <div
          style={{
            background: theme.headingBg,
            borderRadius: '16px',
            padding: '24px',
            border: `1.5px dashed ${theme.accent}50`,
            position: 'relative',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: '-10px',
              left: '20px',
              padding: '3px 16px',
              background: `${theme.accent}33`,
              fontSize: '11px',
              fontWeight: 700,
              color: theme.accent,
              borderRadius: '3px',
              transform: 'rotate(-1.5deg)',
            }}
            aria-hidden="true"
          >
            編集後記
          </div>
          <p style={{ margin: '8px 0 0', fontSize: '14px', lineHeight: 1.8, color: 'var(--ink-700)' }}>
            {issue.editorNote}
          </p>
          <p style={{ margin: '12px 0 0', fontSize: '12px', color: 'var(--ink-500)', textAlign: 'right' }}>
            — {issue.year}年{issue.month}月号 Vol.{issue.volume}
          </p>
        </div>
      </Section>

      {/* ===== バックナンバーへ ===== */}
      <Section className="scroll-animate">
        <div style={{ textAlign: 'center' }}>
          <a
            href="/monthly"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '12px 24px',
              background: `${theme.accent}1a`,
              color: theme.accent,
              borderRadius: '50px',
              fontWeight: 700,
              fontSize: '14px',
              textDecoration: 'none',
              border: `1.5px solid ${theme.accent}4d`,
            }}
          >
            ← バックナンバー一覧
          </a>
        </div>
      </Section>
    </MobileContainer>
    </>
  );
}
