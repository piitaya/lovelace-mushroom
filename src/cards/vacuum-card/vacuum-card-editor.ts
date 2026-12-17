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
import { VACUUM_CARD_EDITOR_NAME, VACUUM_ENTITY_DOMAINS } from "./const";
import {
  VACUUM_COMMANDS,
  VacuumCardConfig,
  vacuumCardConfigStruct,
} from "./vacuum-card-config";

const SCHEMA: HaFormSchema[] = [
  { name: "entity", selector: { entity: { domain: VACUUM_ENTITY_DOMAINS } } },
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
      { name: "icon_animation", selector: { boolean: {} } },
    ],
  },
  ...computeAppearanceFormSchema(),
  {
    name: "commands",
    selector: {
      select: {
        mode: "list",
        multiple: true,
        options: VACUUM_COMMANDS,
        translation_key: "commands",
      },
    },
  },
  {
    type: "grid",
    name: "",
    schema: [
      { name: "show_fan_speed_control", selector: { boolean: {} } },
      { name: "show_fan_speed_state", selector: { boolean: {} } },
    ],
  },
  {
    name: "mode_entity",
    selector: { entity: { domain: ["select", "input_select"] } },
  },
  {
    type: "grid",
    name: "",
    schema: [
      { name: "show_mode_control", selector: { boolean: {} } },
      { name: "show_mode_state", selector: { boolean: {} } },
    ],
  },
  ...computeActionsFormSchema(),
];

@customElement(VACUUM_CARD_EDITOR_NAME)
export class VacuumCardEditor
  extends MushroomBaseElement
  implements LovelaceCardEditor
{
  @state() private _config?: VacuumCardConfig;

  public setConfig(config: VacuumCardConfig): void {
    assert(config, vacuumCardConfigStruct);
    this._config = config;
  }

  private _translations = new EditorTranslationsController(this, "card.vacuum");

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
