import { html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import memoizeOne from "memoize-one";
import { assert } from "superstruct";
import { LocalizeFunc, LovelaceCardEditor, fireEvent } from "../../ha";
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

const computeSchema = memoizeOne((localize: LocalizeFunc): HaFormSchema[] => [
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
            options: HVAC_MODES.map((mode) => ({
              value: mode,
              label: localize(
                `component.climate.entity_component._.state.${mode}`
              ),
            })),
            mode: "dropdown",
            multiple: true,
          },
        },
      },
      { name: "show_temperature_control", selector: { boolean: {} } },
      { name: "collapsible_controls", selector: { boolean: {} } },
    ],
  },
  ...computeActionsFormSchema(),
]);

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

  protected render() {
    if (!this.hass || !this._config) {
      return nothing;
    }

    const schema = computeSchema(this.hass!.localize);

    return html`
      <ha-form
        .hass=${this.hass}
        .data=${this._config}
        .schema=${schema}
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
