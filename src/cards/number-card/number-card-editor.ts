import { html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import { assert } from "superstruct";
import { LovelaceCardEditor, fireEvent } from "../../ha";
import { computeActionsFormSchema } from "../../shared/config/actions-config";
import { computeAppearanceFormSchema } from "../../shared/config/appearance-config";
import { MushroomBaseElement } from "../../utils/base-element";
import { EditorTranslationsController } from "../../utils/form/editor-translations";
import { HaFormSchema } from "../../utils/form/ha-form";
import { NAME_SCHEMA } from "../../utils/form/name-schema";
import { NUMBER_CARD_EDITOR_NAME, NUMBER_ENTITY_DOMAINS } from "./const";
import {
  DISPLAY_MODES,
  NumberCardConfig,
  NumberCardConfigStruct,
} from "./number-card-config";

const SCHEMA: HaFormSchema[] = [
  { name: "entity", selector: { entity: { domain: NUMBER_ENTITY_DOMAINS } } },
  NAME_SCHEMA,
  {
    type: "grid",
    name: "",
    schema: [
      {
        name: "icon",
        selector: { icon: {} },
        context: { icon_entity: "entity" },
      },
      { name: "icon_color", selector: { ui_color: {} } },
    ],
  },
  ...computeAppearanceFormSchema(),
  {
    name: "display_mode",
    selector: {
      select: {
        options: ["default", ...DISPLAY_MODES],
        mode: "dropdown",
        translation_key: "display_mode",
      },
    },
  },
  ...computeActionsFormSchema(),
];

@customElement(NUMBER_CARD_EDITOR_NAME)
export class NumberCardEditor
  extends MushroomBaseElement
  implements LovelaceCardEditor
{
  @state() private _config?: NumberCardConfig;

  public setConfig(config: NumberCardConfig): void {
    assert(config, NumberCardConfigStruct);
    this._config = config;
  }

  private _translations = new EditorTranslationsController(this, "card.number");

  protected render() {
    if (!this.hass || !this._config) {
      return nothing;
    }

    const data = { ...this._config } as any;
    if (!data.display_mode) {
      data.display_mode = "default";
    }

    return html`
      <ha-form
        .hass=${this.hass}
        .data=${data}
        .schema=${SCHEMA}
        .computeLabel=${this._translations.computeLabel}
        .localizeValue=${this._translations.localizeValue}
        @value-changed=${this._valueChanged}
      ></ha-form>
    `;
  }

  private _valueChanged(ev: CustomEvent): void {
    const config = { ...ev.detail.value };

    if (config.display_mode === "default") {
      delete config.display_mode;
    }

    fireEvent(this, "config-changed", { config });
  }
}
