import { HomeAssistant } from "../../ha";
import { findTranslation } from "../../localize";
import { HaFormSchema } from "./ha-form";

const GENERIC_TYPE = "card.generic";

export interface EditorTranslations {
  computeLabel: (schema: HaFormSchema) => string;
  computeHelper: (schema: HaFormSchema) => string | undefined;
  localizeValue: (key: string) => string;
}

export const editorTranslations = (
  getHass: () => HomeAssistant | undefined,
  type?: string
): EditorTranslations => {
  const bases = (type ? [type, GENERIC_TYPE] : [GENERIC_TYPE]).map(
    (base) => `editor.${base}`
  );

  const find = (key: string): string | undefined =>
    findTranslation(
      bases.map((base) => `${base}.${key}`),
      getHass()
    );

  return {
    computeLabel: (schema) => {
      if (schema.type === "expandable") {
        return find(`sections.${schema.name}.name`) ?? "";
      }
      return (
        find(`data.${schema.name}`) ??
        getHass()?.localize(
          `ui.panel.lovelace.editor.card.generic.${schema.name}`
        ) ??
        ""
      );
    },
    computeHelper: (schema) => {
      if (schema.type === "expandable") {
        return find(`sections.${schema.name}.description`);
      }
      return find(`data_description.${schema.name}`);
    },
    localizeValue: (key) => find(`selector.${key}`) ?? "",
  };
};
