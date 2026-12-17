import { html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import { assert } from "superstruct";
import { LovelaceCardEditor, fireEvent } from "../../ha";
import { computeActionsFormSchema } from "../../shared/config/actions-config";
import { MushroomBaseElement } from "../../utils/base-element";
import { EditorTranslationsController } from "../../utils/form/editor-translations";
import { HaFormSchema } from "../../utils/form/ha-form";
import { LAYOUTS } from "../../utils/layout";
import { LEGACY_TEMPLATE_CARD_EDITOR_NAME } from "./const";
import {
  LegacyTemplateCardConfig,
  legacyTemplateCardConfigStruct,
} from "./legacy-template-card-config";

const SCHEMA: HaFormSchema[] = [
  { name: "entity", selector: { entity: {} } },
  {
    name: "icon",
    selector: { template: {} },
  },
  {
    name: "icon_color",
    selector: { template: {} },
  },
  {
    name: "primary",
    selector: { template: {} },
  },
  {
    name: "secondary",
    selector: { template: {} },
  },
  {
    name: "badge_icon",
    selector: { template: {} },
  },
  {
    name: "badge_color",
    selector: { template: {} },
  },
  {
    name: "picture",
    selector: { template: {} },
  },
  {
    type: "grid",
    name: "",
    schema: [
      {
        name: "layout",
        selector: {
          select: {
            options: LAYOUTS,
            mode: "dropdown",
            translation_key: "layout",
          },
        },
      },
      { name: "fill_container", selector: { boolean: {} } },
      { name: "multiline_secondary", selector: { boolean: {} } },
    ],
  },
  ...computeActionsFormSchema(),
];

@customElement(LEGACY_TEMPLATE_CARD_EDITOR_NAME)
export class TemplateCardEditor
  extends MushroomBaseElement
  implements LovelaceCardEditor
{
  @state() private _config?: LegacyTemplateCardConfig;

  public setConfig(config: LegacyTemplateCardConfig): void {
    assert(config, legacyTemplateCardConfigStruct);
    this._config = config;
  }

  private _translations = new EditorTranslationsController(
    this,
    "card.legacy-template"
  );

  private get _computeHelper() {
    const { computeHelper } = this._translations;
    return (schema: HaFormSchema) =>
      schema.name === "entity" ? computeHelper(schema) : undefined;
  }

  protected render() {
    if (!this.hass || !this._config) {
      return nothing;
    }

    return html`
      <ha-form
        .hass=${this.hass}
        .data=${this._config}
        .schema=${SCHEMA}
        .computeLabel=${this._translations.computeLabel}
        .computeHelper=${this._computeHelper}
        .localizeValue=${this._translations.localizeValue}
        @value-changed=${this._valueChanged}
      ></ha-form>
    `;
  }

  private _valueChanged(ev: CustomEvent): void {
    fireEvent(this, "config-changed", { config: ev.detail.value });
  }
}
