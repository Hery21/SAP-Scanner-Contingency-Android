# Texts and languages

The app speaks Indonesian, which is the default and is chosen whatever the language of the device, and English. There is no
i18n library: a typed dictionary and a small provider.

## Layout

```text
src/i18n/
  languages.ts       the languages, the default (Indonesian), each language named in itself
  messages.ts        the type of a dictionary: every text, grouped by screen
  locales/id.ts      Indonesian
  locales/en.ts      English
  dictionaries.ts    language to dictionary
  format.ts          fills placeholders in a text
  I18nProvider.tsx   the provider, with setLanguage and toggleLanguage
  useI18n.ts         the hook
```

## Use

```text
const { messages, language, setLanguage, toggleLanguage } = useI18n()

messages.signIn.title
messages.errors[failure.code]
format(messages.signIn.retrying, { attempt, maxAttempts })
```

## Adding a text

1. Add the key to the `Messages` type in `messages.ts`, under its screen.
2. Write it in `locales/id.ts` and `locales/en.ts`. TypeScript fails until both have it.
3. A text with a number or a name uses a placeholder in curly braces, with the same name in both languages.
4. `dictionaries.test.ts` fails if a text is missing in one language, is empty, has a space around it, has other placeholders, or is
   the same in both languages, which is a text that was not translated.

## Rules

- An error is shown with `messages.errors[code]`. The title and the detail that the server sends are for logs and are never shown
  (api/README.md, Errors).
- A new error code in the API contract has no text yet, so a test fails until both languages have one.
- A new language is added to `LANGUAGES` and `LANGUAGE_NAMES` in `languages.ts`, gets a locale file, and is added to `dictionaries.ts`.
- The language is kept in memory and is not remembered after the app closes. The theme choice is the same. Both wait for the storage
  decision of Phase 5.
- The provider is not in the root layout yet. Unit 1.8 puts it there, together with the sign-in route.
