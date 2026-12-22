import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";

import { brand } from "@/lib/theme";

/** PassaVisão's mark: an eye whose pupil is a map pin. `plain` draws it in one color, for use on the brand band. */
export function BrandMark({ size = 32, plain }: { size?: number; plain?: string }) {
  const eye = plain ?? "#ffffff";
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" accessibilityLabel="PassaVisão">
      {plain ? null : (
        <>
          <Defs>
            <LinearGradient id="pv" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={brand.gradient[0]} />
              <Stop offset="0.55" stopColor={brand.gradient[1]} />
              <Stop offset="1" stopColor={brand.gradient[2]} />
            </LinearGradient>
          </Defs>
          <Rect width="64" height="64" rx="16" fill="url(#pv)" />
        </>
      )}
      {plain ? (
        <>
          <Path
            fillRule="evenodd"
            d="M6 32C13 20.5 21.8 15 32 15s19 5.5 26 17C51 43.5 42.2 49 32 49S13 43.5 6 32ZM32 21.5c-5.2 0-9.2 3.9-9.2 8.9 0 5.9 6.3 11 8.3 12.5.5.4 1.3.4 1.8 0 2-1.5 8.3-6.6 8.3-12.5 0-5-4-8.9-9.2-8.9Z"
            fill={eye}
          />
          <Circle cx="32" cy="30.5" r="3.4" fill={eye} />
        </>
      ) : (
        <>
          <Path d="M6 32C13 20.5 21.8 15 32 15s19 5.5 26 17C51 43.5 42.2 49 32 49S13 43.5 6 32Z" fill={eye} />
          <Path
            d="M32 21.5c-5.2 0-9.2 3.9-9.2 8.9 0 5.9 6.3 11 8.3 12.5.5.4 1.3.4 1.8 0 2-1.5 8.3-6.6 8.3-12.5 0-5-4-8.9-9.2-8.9Z"
            fill={brand.magenta}
          />
          <Circle cx="32" cy="30.5" r="3.4" fill="#ffffff" />
        </>
      )}
    </Svg>
  );
}