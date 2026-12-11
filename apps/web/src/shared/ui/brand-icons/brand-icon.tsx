import type { ReactNode } from 'react';
import {
  IconEnvelope,
  IconFlake,
  IconGift,
  IconMask,
  IconRibbon,
  IconSeal,
  IconStar,
  IconTag,
} from './icons';

export const BRAND_ICON_NAMES = [
  'envelope',
  'seal',
  'gift',
  'tag',
  'star',
  'flake',
  'mask',
  'ribbon',
] as const;

export type BrandIconName = (typeof BRAND_ICON_NAMES)[number];

const ICONS: Record<BrandIconName, (props: { className?: string }) => ReactNode> = {
  envelope: IconEnvelope,
  seal: IconSeal,
  gift: IconGift,
  tag: IconTag,
  star: IconStar,
  flake: IconFlake,
  mask: IconMask,
  ribbon: IconRibbon,
};

type BrandIconProps = {
  name: BrandIconName;
  size?: number;
  className?: string;
  title?: string;
  tone?: 'brand' | 'ink' | 'muted';
};

export function BrandIcon({
  name,
  size = 24,
  className = '',
  title,
  tone = 'brand',
}: BrandIconProps) {
  const Svg = ICONS[name];
  return (
    <span
      className={`brand-icon brand-icon-${tone}${className ? ` ${className}` : ''}`}
      style={{ width: size, height: size }}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <Svg />
    </span>
  );
}
