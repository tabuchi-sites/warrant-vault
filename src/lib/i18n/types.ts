export type Locale = "pt" | "en" | "es";

export const SUPPORTED_LOCALES: {
  code: Locale;
  short: string;
  label: string;
  intl: string;
  currency: string;
  currencySymbol: string;
}[] = [
  {
    code: "pt",
    short: "PT",
    label: "Português",
    intl: "pt-BR",
    currency: "BRL",
    currencySymbol: "R$",
  },
  {
    code: "en",
    short: "EN",
    label: "English",
    intl: "en-US",
    currency: "USD",
    currencySymbol: "$",
  },
  {
    code: "es",
    short: "ES",
    label: "Español",
    intl: "es-ES",
    currency: "EUR",
    currencySymbol: "€",
  },
];

export function getLocaleConfig(locale: Locale) {
  return (
    SUPPORTED_LOCALES.find((l) => l.code === locale) ?? SUPPORTED_LOCALES[0]
  );
}
