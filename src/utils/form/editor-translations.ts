import memoizeOne from "memoize-one";
import {
  findTranslation,
  TranslationsController,
  TranslationsHost,
} from "../../localize";
import { HaFormSchema } from "./ha-form";

const GENERIC_TYPE = "card.generic";

export class EditorTranslationsController extends TranslationsController {
  constructor(
    host: TranslationsHost,
    private _type?: string
  ) {
    super(host);
  }

  public get computeLabel() {
    return this._form(this.language).computeLabel;
  }

  public get computeHelper() {
    return this._form(this.language).computeHelper;
  }

  public get localizeValue() {
    return this._form(this.language).localizeValue;
  }

  private _form = memoizeOne((language: string) => {
    const types = this._type ? [this._type, GENERIC_TYPE] : [GENERIC_TYPE];

    const find = (key: string): string | undefined =>
      findTranslation(
        types.map((type) => `editor.${type}.${key}`),
        language
      );

    return {
      computeLabel: (schema: HaFormSchema): string => {
        if (schema.type === "expandable") {
          return find(`sections.${schema.name}.name`) ?? "";
        }
        return (
          find(`data.${schema.name}`) ??
          this._host.hass?.localize(
            `ui.panel.lovelace.editor.card.generic.${schema.name}`
          ) ??
          ""
        );
      },
      computeHelper: (schema: HaFormSchema): string | undefined => {
        if (schema.type === "expandable") {
          return find(`sections.${schema.name}.description`);
        }
        return find(`data_description.${schema.name}`);
      },
      localizeValue: (key: string): string => find(`selector.${key}`) ?? "",
    };
  });
}
