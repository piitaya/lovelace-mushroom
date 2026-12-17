import { boolean, enums, Infer, object, optional } from "superstruct";
import { HaFormSchema } from "../../utils/form/ha-form";
import { IconType, ICON_TYPES, Info, INFOS } from "../../utils/info";
import { Layout, LAYOUTS, layoutStruct } from "../../utils/layout";

export const appearanceSharedConfigStruct = object({
  layout: optional(layoutStruct),
  fill_container: optional(boolean()),
  primary_info: optional(enums(INFOS)),
  secondary_info: optional(enums(INFOS)),
  icon_type: optional(enums(ICON_TYPES)),
});

export type AppearanceSharedConfig = Infer<typeof appearanceSharedConfigStruct>;

export type Appearance = {
  layout: Layout;
  fill_container: boolean;
  primary_info: Info;
  secondary_info: Info;
  icon_type: IconType;
};

export const ALIGNMENTS = ["start", "center", "end", "justify"] as const;

export function computeAppearanceFormSchema(): HaFormSchema[] {
  return [
    {
      type: "grid",
      name: "",
      schema: [
        {
          name: "layout",
          selector: {
            select: {
              options: [...LAYOUTS],
              mode: "dropdown",
              translation_key: "layout",
            },
          },
        },
        { name: "fill_container", selector: { boolean: {} } },
      ],
    },
    {
      type: "grid",
      name: "",
      schema: [
        {
          name: "primary_info",
          selector: {
            select: {
              options: [...INFOS],
              mode: "dropdown",
              translation_key: "info",
            },
          },
        },
        {
          name: "secondary_info",
          selector: {
            select: {
              options: [...INFOS],
              mode: "dropdown",
              translation_key: "info",
            },
          },
        },
        {
          name: "icon_type",
          selector: {
            select: {
              options: [...ICON_TYPES],
              mode: "dropdown",
              translation_key: "icon_type",
            },
          },
        },
      ],
    },
  ];
}
