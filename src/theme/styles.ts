import {StyleSheet} from 'react-native';

import {Configs} from '../commons/Configs';
import {COLORS} from './colors';

export const Styles = {
    flexColumn: {
        flex: 1
    },

    typography: {
        heading: {
            h6_medium: {
                color: COLORS.BLACK,
                fontSize: Configs.FontSize.size14,
                fontFamily: Configs.FontFamily.medium
            },
            h5_medium: {
                color: COLORS.BLACK,
                fontSize: Configs.FontSize.size16,
                fontFamily: Configs.FontFamily.medium
            },
            h4_medium: {
                color: COLORS.BLACK,
                fontSize: Configs.FontSize.size18,
                fontFamily: Configs.FontFamily.semiBold
            },
            h3_medium: {
                color: COLORS.BLACK,
                fontSize: Configs.FontSize.size24,
                fontFamily: Configs.FontFamily.bold
            },
            h2_medium: {
                color: COLORS.BLACK,
                fontSize: Configs.FontSize.size32,
                fontFamily: Configs.FontFamily.medium
            },
            h1_medium: {
                color: COLORS.BLACK,
                fontSize: Configs.FontSize.size40,
                fontFamily: Configs.FontFamily.semiBold
            }
        },
        body: {
            regular: {
                color: COLORS.BLACK,
                fontSize: Configs.FontSize.size14,
                fontFamily: Configs.FontFamily.bold
            }
        }
    }
};

/// //////
//   shadow: {
//     backgroundColor: COLORS.WHITE,
//     shadowColor: COLORS.BLACK,
//     shadowOffset: {
//       width: 0,
//       height: 0,
//     },
//     shadowOpacity: 0.3,
//     shadowRadius: 4,
//     elevation: 1,
//   },
//   heavyShadow: {
//     backgroundColor: COLORS.WHITE,
//     shadowColor: COLORS.BLACK,
//     shadowOffset: {
//       width: 0,
//       height: 0,
//     },
//     shadowOpacity: 1,
//     shadowRadius: 14,
//     elevation: 10,
//   },
//   textTransform: {
//     textTransform: 'uppercase',
//   },
// };

export const HtmlStyles = {
    a: {
    // ...Styles.typography.regular,
        color: COLORS.GRAY_400,
        fontSize: Configs.FontSize.size13,
        fontFamily: Configs.FontFamily.semiBold
    },
    b: {
    // ...Styles.typography.medium,
        color: COLORS.BLUE_400,
        fontSize: Configs.FontSize.size13,
        fontFamily: Configs.FontFamily.semiBold
    },
    w: {
    // ...Styles.typography.regular,
        color: COLORS.WHITE,
        fontSize: Configs.FontSize.size13,
        textAlign: 'center'
    }
};
