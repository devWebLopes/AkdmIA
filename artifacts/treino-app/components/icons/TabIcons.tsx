import React from "react";
import Svg, {
  Circle,
  Ellipse,
  Path,
  Rect,
  G,
} from "react-native-svg";

interface IconProps {
  color: string;
  size?: number;
}

export function HomeIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 9.5L12 3L21 9.5V20C21 20.5523 20.5523 21 20 21H15V15H9V21H4C3.44772 21 3 20.5523 3 20V9.5Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="none"
      />
      <Path
        d="M9 21V15H15V21"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

export function HomeIconFilled({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 9.5L12 3L21 9.5V20C21 20.5523 20.5523 21 20 21H15V15H9V21H4C3.44772 21 3 20.5523 3 20V9.5Z"
        fill={color}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function DumbbellIcon({ color, size = 30 }: IconProps) {
  return (
    <Svg width={size} height={size * 0.6} viewBox="0 0 50 30" fill="none">
      {/* Left end cap */}
      <Rect x="0" y="10" width="5" height="10" rx="2.5" fill={color} />
      {/* Left outer plate */}
      <Rect x="5" y="6" width="6" height="18" rx="3" fill={color} />
      {/* Left inner plate */}
      <Rect x="11" y="9" width="4" height="12" rx="2" fill={color} />
      {/* Bar */}
      <Rect x="15" y="13" width="20" height="4" rx="2" fill={color} />
      {/* Right inner plate */}
      <Rect x="35" y="9" width="4" height="12" rx="2" fill={color} />
      {/* Right outer plate */}
      <Rect x="39" y="6" width="6" height="18" rx="3" fill={color} />
      {/* Right end cap */}
      <Rect x="45" y="10" width="5" height="10" rx="2.5" fill={color} />
    </Svg>
  );
}

export function WeightPlateIcon({ color, size = 26 }: IconProps) {
  const cx = size / 2;
  const cy = size / 2;
  const outerR = size / 2 - 1;
  const middleR = size / 2 - 5;
  const innerR = size / 2 - 9;
  const holeR = size / 2 - 11;

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none">
      {/* Outer rim */}
      <Circle cx={cx} cy={cy} r={outerR} fill={color} />
      {/* Middle groove */}
      <Circle cx={cx} cy={cy} r={middleR} fill="transparent" stroke="rgba(255,255,255,0.15)" strokeWidth={1.5} />
      {/* Inner ring */}
      <Circle cx={cx} cy={cy} r={innerR} fill="rgba(0,0,0,0.25)" />
      {/* Center hole */}
      <Circle cx={cx} cy={cy} r={holeR} fill={color} />
    </Svg>
  );
}

export function CalendarIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="4" width="18" height="17" rx="3" stroke={color} strokeWidth={1.8} fill="none" />
      <Path d="M3 9H21" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M8 2V6" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M16 2V6" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Circle cx="8" cy="14" r="1.2" fill={color} />
      <Circle cx="12" cy="14" r="1.2" fill={color} />
      <Circle cx="16" cy="14" r="1.2" fill={color} />
    </Svg>
  );
}

export function CalendarIconFilled({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="4" width="18" height="17" rx="3" fill={color} />
      <Path d="M3 9H21" stroke="rgba(255,255,255,0.4)" strokeWidth={1.5} />
      <Path d="M8 2V6" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path d="M16 2V6" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Circle cx="8" cy="14" r="1.2" fill="white" />
      <Circle cx="12" cy="14" r="1.2" fill="white" />
      <Circle cx="16" cy="14" r="1.2" fill="white" />
    </Svg>
  );
}

export function ProfileIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8" r="4" stroke={color} strokeWidth={1.8} fill="none" />
      <Path
        d="M4 20C4 16.6863 7.58172 14 12 14C16.4183 14 20 16.6863 20 20"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

export function ProfileIconFilled({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8" r="4" fill={color} />
      <Path
        d="M4 20C4 16.6863 7.58172 14 12 14C16.4183 14 20 16.6863 20 20"
        stroke={color}
        strokeWidth={2.5}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}
