import { IntlMessageFormat } from "intl-messageformat";
import { ReactiveController, ReactiveControllerHost } from "lit";
import { HomeAssistant } from "./ha";
import * as en from "./translations/en.json";

const DEFAULT_LANGUAGE = "en";

const loaders = import.meta.glob<Record<string, unknown>>(
  ["./translations/*.json", "!./translations/en.json"],
  { import: "default" }
);

const languages: Record<string, unknown> = { en };

const loading = new Map<string, Promise<void>>();

export function loadTranslations(
  language: string = document.documentElement.lang
): Promise<void> | undefined {
  const loader = loaders[`./translations/${language}.json`];
  if (!loader || language in languages) {
    return undefined;
  }
  let promise = loading.get(language);
  if (!promise) {
    promise = loader().then(
      (translations) => {
        languages[language] = translations;
      },
      (err) => {
        languages[language] = {};
        console.error(`Failed to load "${language}" translations`, err);
      }
    );
    loading.set(language, promise);
  }
  return promise;
}

function getTranslatedString(key: string, language: string): unknown {
  try {
    return key
      .split(".")
      .reduce((o, i) => (o as Record<string, unknown>)[i], languages[language]);
  } catch (_) {
    return undefined;
  }
}

export function findTranslation(
  keys: string[],
  language: string
): string | undefined {
  for (const lang of new Set([language, DEFAULT_LANGUAGE])) {
    for (const key of keys) {
      const translated = getTranslatedString(key, lang);
      if (translated && typeof translated === "string") {
        return translated;
      }
    }
  }
  return undefined;
}

export type LocalizeFunc = (
  key: string,
  argObject?: Record<string, any>
) => string;

const createLocalize =
  (language: string): LocalizeFunc =>
  (key, argObject = {}) => {
    const translated = findTranslation([key], language);
    if (!translated) return key;
    try {
      const translatedMessage = new IntlMessageFormat(translated, language);
      return translatedMessage.format<string>(argObject) as string;
    } catch (e) {
      console.error(
        `Error formatting message for key "${key}" with lang "${language}":`,
        e
      );
      return translated;
    }
  };

export type TranslationsHost = ReactiveControllerHost & {
  hass?: HomeAssistant;
};

export class TranslationsController implements ReactiveController {
  public language = DEFAULT_LANGUAGE;

  public localize = createLocalize(DEFAULT_LANGUAGE);

  private _hassLanguage?: string;

  constructor(protected _host: TranslationsHost) {
    _host.addController(this);
  }

  public hostUpdate(): void {
    const language = this._host.hass?.language;
    if (!language || language === this._hassLanguage) {
      return;
    }
    this._hassLanguage = language;
    const loaded = loadTranslations(language);
    if (!loaded) {
      this._setLanguage(language);
      return;
    }
    loaded.then(() => {
      if (this._hassLanguage === language) {
        this._setLanguage(language);
        this._host.requestUpdate();
      }
    });
  }

  private _setLanguage(language: string): void {
    this.language = language;
    this.localize = createLocalize(language);
  }
}
