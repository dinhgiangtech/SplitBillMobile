import {PixelRatio, Platform, StatusBar} from 'react-native';

import DimensionUtils, {SCREEN_WIDTH} from '@/utils/DimensionUtils';

export const isIOS = Platform.OS === 'ios';

export const STATUSBAR_HEIGHT = isIOS
    ? 40
    : StatusBar.currentHeight
        ? StatusBar.currentHeight
        : 0;
export const PADDING_BOTTOM = DimensionUtils.getPaddingBottomByDevice();
export const PADDING_TOP = DimensionUtils.getPaddingTopByDevice();
export const BOTTOM_HEIGHT = isIOS ? 75 + PADDING_BOTTOM : 60 + PADDING_BOTTOM;
export const HEADER_PADDING = STATUSBAR_HEIGHT + PADDING_TOP;
export const TAB_BAR_HEIGHT = 50;

// based on design scale
const scale = SCREEN_WIDTH / 375;

export function actuatedNormalize(size: number) {
    const newSize = size * scale;
    if (isIOS) {
        return Math.round(PixelRatio.roundToNearestPixel(newSize));
    }
    return Math.round(PixelRatio.roundToNearestPixel(newSize));
}

export const Configs = {
    API_URL: 'http://localhost:3000',  // Update this with your actual API URL
    heightHeader: 50,
    FontFamily: {
        regular: 'Inter-Regular',
        semiBold: 'Inter-SemiBold',
        bold: 'Inter-Bold',
        medium: 'Inter-Medium'
    },
    FontSize: {
        size2: 2,
        size4: 4,
        size7: 7,
        size8: 8,
        size9: 9,
        size10: 10,
        size11: 11,
        size12: 12,
        size13: 13,
        size14: 14,
        size15: 15,
        size16: 16,
        size17: 17,
        size18: 18,
        size19: 19,
        size20: 20,
        size22: 22,
        size24: 24,
        size25: 25,
        size30: 30,
        size35: 35,
        size50: 50
    },
    IconSize: {
        size8: 8,
        size10: 10,
        size12: 12,
        size14: 14,
        size16: 16,
        size18: 18,
        size20: 20,
        size22: 22,
        size24: 24,
        size26: 26,
        size28: 28,
        size30: 30,
        size32: 32,
        size34: 34,
        size36: 36,
        size38: 38,
        size40: 40
    }
} as const;

export const TOP_HEIGHT = Platform.select({
    ios: Configs.heightHeader + DimensionUtils.getPaddingTopByDevice(),
    android: Configs.heightHeader + (StatusBar.currentHeight || 0) - 20
});
export const TOAST_POSITION = TOP_HEIGHT || 0 + 30;

export const TIMEOUT_API = 6e5; // milliseconds
export const LOCATION_DELTA = 50; // meter

export const MAX_IMAGE_SIZE = 30 * 1048576;
export const IMAGE_RATIO = 1.34;
export const MIN_YEAR = 1980;
export const ONE_MILLION = 1e6;
export const ONE_THOUSAND = 1e3;
export const PRICE_MILLION_SUFFIX = '.000.000';
export const PRICE_THOUSAND_SUFFIX = '.000';
export const PRICE_THOUSAND_SUFFIX_WO_DOT = '000';

export const PAGE_SIZE = 15;
