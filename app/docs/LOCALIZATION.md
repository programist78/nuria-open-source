# Localization System

## Overview

The app automatically detects and sets the user's preferred language based on their device's locale settings. If the device locale is not supported, it defaults to English.

## How It Works

### Automatic Detection

When the app starts, the `LocaleProvider` (in `app/_layout.tsx`) automatically:
1. Checks if the user has previously selected a language
2. If not, detects the device's locale using `expo-localization`
3. Maps the device locale to one of the supported app languages
4. Falls back to English if no match is found

### Supported Languages

The app currently supports the following languages:
- 🇬🇧 English (en)
- 🇩🇪 German (de)
- 🇺🇦 Ukrainian (uk)
- 🇮🇹 Italian (it)
- 🇨🇳 Chinese (zh)
- 🇮🇳 Hindi (hi)
- 🇪🇸 Spanish (es)
- 🇫🇷 French (fr)
- 🇷🇺 Russian (ru)
- 🇵🇹 Portuguese (pt)
- 🇷🇴 Romanian (ro)
- 🇦🇿 Azerbaijani (az)
- 🇳🇱 Dutch (nl)

## Architecture

### Core Files

1. **`services/locales/index.tsx`**
   - Contains `localeService` with methods:
     - `get()`: Get saved locale from AsyncStorage
     - `set(code)`: Set and save locale
     - `initializeLocale()`: Auto-detect and initialize locale based on device settings

2. **`contexts/LocaleContext.tsx`**
   - Provides React context for locale state management
   - Exports `useLocale()` hook for components to access and change locale

3. **`app/_layout.tsx`**
   - Root layout that wraps the app with `LocaleProvider`
   - Ensures locale is initialized on app startup

4. **`constants/languages.ts`**
   - List of all supported languages with their codes, labels, and flags

5. **`const/translations/locales/index.ts`**
   - Contains all translation strings for each language

## Usage in Components

### Using the Locale Hook

```typescript
import { useLocale } from "@/contexts/LocaleContext";

function MyComponent() {
  const { locale, setLocale } = useLocale();
  
  // Get current locale
  console.log(locale); // e.g., "en"
  
  // Change locale
  const handleLanguageChange = async (newLocale: string) => {
    await setLocale(newLocale);
  };
  
  return <Text>{locale}</Text>;
}
```

### Using Translation Function

```typescript
import { t } from "@/const/translations";

function MyComponent() {
  return <Text>{t("appName")}</Text>;
}
```

## Locale Mapping

The system maps device locales (with region codes) to app locales. For example:
- `en-US`, `en-GB`, `en-CA` → `en`
- `de-DE`, `de-AT`, `de-CH` → `de`
- `uk-UA` → `uk`
- `es-ES`, `es-MX`, `es-AR` → `es`

The full mapping can be found in `services/locales/index.tsx`.

## User Preferences

Users can manually change their language in two places:
1. **Get Started Screen**: Language selector at the top
2. **Settings Screen**: Language option in settings

Once a user manually selects a language, that preference is saved and will be used on subsequent app launches, overriding the device locale.

## Adding a New Language

To add a new language:

1. Add translations to `const/translations/locales/index.ts`:
```typescript
export const translations = {
  // ... existing languages
  pl: {
    appName: "Nuria",
    tagline: "Polish translation...",
    // ... other translations
  }
};
```

2. Add language info to `constants/languages.ts`:
```typescript
export const LANGUAGES = [
  // ... existing languages
  { code: 'pl', label: 'Polski', flag: '🇵🇱' },
];
```

3. Add locale mapping to `services/locales/index.tsx`:
```typescript
const localeMap: Record<string, string> = {
  // ... existing mappings
  'pl': 'pl',
  'pl-PL': 'pl',
};
```

## Testing

To test locale detection:
1. Change device language in iOS Settings or Android Settings
2. Force quit and reopen the app
3. The app should automatically display in the new language (if supported)
4. If unsupported, it should default to English

## Troubleshooting

- **Locale not changing**: Clear app data/cache or uninstall and reinstall
- **Default to English**: Check if the device locale is in the `localeMap`
- **Translations missing**: Verify all translation keys exist in `const/translations/locales/index.ts`

