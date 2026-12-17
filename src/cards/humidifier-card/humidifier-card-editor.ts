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
import {
  HUMIDIFIER_CARD_EDITOR_NAME,
  HUMIDIFIER_ENTITY_DOMAINS,
} from "./const";
import {
  HumidifierCardConfig,
  humidifierCardConfigStruct,
} from "./humidifier-card-config";

const SCHEMA: HaFormSchema[] = [
  {
    name: "entity",
    selector: { entity: { domain: HUMIDIFIER_ENTITY_DOMAINS } },
  },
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
    type: "grid",
    name: "",
    schema: [
      { name: "show_target_humidity_control", selector: { boolean: {} } },
      { name: "collapsible_controls", selector: { boolean: {} } },
    ],
  },
  ...computeActionsFormSchema(),
];

@customElement(HUMIDIFIER_CARD_EDITOR_NAME)
export class HumidifierCardEditor
  extends MushroomBaseElement
  implements LovelaceCardEditor
{
  @state() private _config?: HumidifierCardConfig;

  public setConfig(config: HumidifierCardConfig): void {
    assert(config, humidifierCardConfigStruct);
    this._config = config;
  }

  private _translations = new EditorTranslationsController(
    this,
    "card.humidifier"
  );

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
        .localizeValue=${this._translations.localizeValue}
        @value-changed=${this._valueChanged}
      ></ha-form>
    `;
  }

  private _valueChanged(ev: CustomEvent): void {
    fireEvent(this, "config-changed", { config: ev.detail.value });
  }
}
