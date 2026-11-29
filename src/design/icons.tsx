/** Line icons from prototype/index.html, as react-native-svg components. */
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { colors } from './tokens';

type P = { color?: string; size?: number; strokeWidth?: number };

const line = (strokeWidth: number, color: string) =>
  ({ fill: 'none', stroke: color, strokeWidth, strokeLinecap: 'round', strokeLinejoin: 'round' }) as const;

export function Sparkle({ color = colors.accent, size = 20 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 3l1.9 4.9L19 9.8l-5.1 1.9L12 17l-1.9-5.3L5 9.8l5.1-1.9z" {...line(1.6, color)} />
      <Path d="M19 15l.8 2.2 2.2.8-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" {...line(1.6, color)} />
    </Svg>
  );
}

export function HomeIcon({ color = colors.muted, size = 22 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z" {...line(1.6, color)} />
    </Svg>
  );
}

export function TryOnIcon({ color = colors.muted, size = 22 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 3l1.9 4.9L19 9.8l-5.1 1.9L12 17l-1.9-5.3L5 9.8l5.1-1.9z" {...line(1.6, color)} />
      <Path d="M5 21h14" {...line(1.6, color)} />
    </Svg>
  );
}

export function AuraIcon({ color = colors.muted, size = 22 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={3.2} {...line(1.6, color)} />
      <Circle cx={12} cy={12} r={6.5} opacity={0.6} {...line(1.6, color)} />
      <Circle cx={12} cy={12} r={9.5} opacity={0.3} {...line(1.6, color)} />
    </Svg>
  );
}

export function WardrobeIcon({ color = colors.muted, size = 22 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 7.2a2.1 2.1 0 1 1 2.1-2.1" {...line(1.6, color)} />
      <Path d="M12 7.2V9l-8.4 6.6A1.3 1.3 0 0 0 4.4 18h15.2a1.3 1.3 0 0 0 .8-2.4L12 9" {...line(1.6, color)} />
    </Svg>
  );
}

export function ProfileIcon({ color = colors.muted, size = 22 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={12} cy={8} r={4} {...line(1.6, color)} />
      <Path d="M4 21c1.2-4 4.2-6 8-6s6.8 2 8 6" {...line(1.6, color)} />
    </Svg>
  );
}

export function ScanIcon({ color = colors.primary, size = 20 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M7 12h10" {...line(1.6, color)} />
    </Svg>
  );
}

export function BellIcon({ color = colors.primary, size = 20 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" {...line(1.6, color)} />
      <Path d="M10 20a2 2 0 0 0 4 0" {...line(1.6, color)} />
    </Svg>
  );
}

export function BottleIcon({ color = colors.accent, size = 26 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M9 3h6v4H9z" {...line(1.5, color)} />
      <Path d="M8 7h8l1 4v9a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-9z" {...line(1.5, color)} />
    </Svg>
  );
}

export function Chevron({ color = colors.muted, size = 18, dir = 'right' }: P & { dir?: 'right' | 'left' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={dir === 'right' ? 'M9 6l6 6-6 6' : 'M15 6l-6 6 6 6'} {...line(1.8, color)} />
    </Svg>
  );
}

export function CameraIcon({ color = colors.primary, size = 13 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x={3} y={6} width={18} height={14} rx={3} {...line(2, color)} />
      <Circle cx={12} cy={13} r={3.5} {...line(2, color)} />
      <Path d="M9 6l1.5-2h3L15 6" {...line(2, color)} />
    </Svg>
  );
}

export function PlusIcon({ color = colors.accent, size = 26 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 5v14M5 12h14" {...line(1.8, color)} />
    </Svg>
  );
}

export function HeartIcon({ color = colors.primary, size = 16, filled }: P & { filled?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" fill={filled ? color : 'none'} stroke={color} strokeWidth={1.7} />
    </Svg>
  );
}

export function GalleryIcon({ color = colors.secondary, size = 24 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x={3} y={3} width={18} height={18} rx={3} {...line(1.6, color)} />
      <Circle cx={9} cy={9} r={2} {...line(1.6, color)} />
      <Path d="M21 16l-5-5-9 9" {...line(1.6, color)} />
    </Svg>
  );
}

export function LinkIcon({ color = colors.secondary, size = 24 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" {...line(1.6, color)} />
      <Path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" {...line(1.6, color)} />
    </Svg>
  );
}

export function ReceiptIcon({ color = colors.secondary, size = 24 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M4 7h16M4 12h16M4 17h10" {...line(1.6, color)} />
    </Svg>
  );
}
