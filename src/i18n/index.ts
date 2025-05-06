import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './translations/en';
import vi from './translations/vi';

// Cấu hình i18n
i18n
  .use(initReactI18next)
  .init({
    compatibilityJSON: 'v3',
    resources: {
      en: {
        translation: en
      },
      vi: {
        translation: vi
      }
    },
    lng: 'vi', // Ngôn ngữ mặc định là tiếng Việt
    fallbackLng: 'en', // Ngôn ngữ dự phòng là tiếng Anh
    interpolation: {
      escapeValue: false // React đã xử lý XSS
    },
    react: {
      useSuspense: false // Không sử dụng Suspense
    }
  });

export default i18n; 