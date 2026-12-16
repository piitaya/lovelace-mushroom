import { html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import { assert } from "superstruct";
import { LovelaceCardEditor, fireEvent } from "../../ha";
import { computeActionsFormSchema } from "../../shared/config/actions-config";
import { computeAppearanceFormSchema } from "../../shared/config/appearance-config";
import { MushroomBaseElement } from "../../utils/base-element";
import { editorTranslations } from "../../utils/form/editor-translations";
import { HaFormSchema } from "../../utils/form/ha-form";
import { NAME_SCHEMA } from "../../utils/form/name-schema";
import {
  ClimateCardConfig,
  climateCardConfigStruct,
  HVAC_MODES,
} from "./climate-card-config";
import { CLIMATE_CARD_EDITOR_NAME, CLIMATE_ENTITY_DOMAINS } from "./const";

const HVAC_MODE_OPTION_PREFIX = "hvac_modes.options.";

const SCHEMA: HaFormSchema[] = [
  {
    name: "entity",
    selector: { entity: { domain: CLIMATE_ENTITY_DOMAINS } },
  },
  NAME_SCHEMA,
  {
    name: "icon",
    selector: { icon: {} },
    context: { icon_entity: "entity" },
  },
  ...computeAppearanceFormSchema(),
  {
    type: "grid",
    name: "",
    schema: [
      {
        name: "hvac_modes",
        selector: {
          select: {
            options: HVAC_MODES,
            mode: "dropdown",
            multiple: true,
            translation_key: "hvac_modes",
          },
        },
      },
      { name: "show_temperature_control", selector: { boolean: {} } },
      { name: "collapsible_controls", selector: { boolean: {} } },
    ],
  },
  ...computeActionsFormSchema(),
];

@customElement(CLIMATE_CARD_EDITOR_NAME)
export class ClimateCardEditor
  extends MushroomBaseElement
  implements LovelaceCardEditor
{
  @state() private _config?: ClimateCardConfig;

  public setConfig(config: ClimateCardConfig): void {
    assert(config, climateCardConfigStruct);
    this._config = config;
  }

  private _translations = editorTranslations(() => this.hass, "card.climate");

  private _localizeValue = (key: string) => {
    const translated = this._translations.localizeValue(key);
    if (translated || !key.startsWith(HVAC_MODE_OPTION_PREFIX)) {
      return translated;
    }
    const mode = key.slice(HVAC_MODE_OPTION_PREFIX.length);
    return this.hass!.localize(
      `component.climate.entity_component._.state.${mode}`
    );
  };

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
        .localizeValue=${this._localizeValue}
        @value-changed=${this._valueChanged}
      ></ha-form>
    `;
  }

  private _valueChanged(ev: CustomEvent): void {
    fireEvent(this, "config-changed", { config: ev.detail.value });
  }
}
