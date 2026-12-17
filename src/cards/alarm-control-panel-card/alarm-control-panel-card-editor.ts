import { html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import { assert } from "superstruct";
import { LovelaceCardEditor, fireEvent } from "../../ha";
import { computeActionsFormSchema } from "../../shared/config/actions-config";
import { computeAppearanceFormSchema } from "../../shared/config/appearance-config";
import { MushroomBaseElement } from "../../utils/base-element";
import { EditorTranslationsController } from "../../utils/form/editor-translations";
import { HaFormSchema } from "../../utils/form/ha-form";
import { UiAction } from "../../utils/form/ha-selector";
import { NAME_SCHEMA } from "../../utils/form/name-schema";
import {
  AlarmControlPanelCardConfig,
  alarmControlPanelCardCardConfigStruct,
} from "./alarm-control-panel-card-config";
import {
  ALARM_CONTROl_PANEL_CARD_EDITOR_NAME,
  ALARM_CONTROl_PANEL_ENTITY_DOMAINS,
} from "./const";

const actions: UiAction[] = [
  "more-info",
  "navigate",
  "url",
  "perform-action",
  "assist",
  "none",
];

const states = [
  "armed_home",
  "armed_away",
  "armed_night",
  "armed_vacation",
  "armed_custom_bypass",
];

const SCHEMA: HaFormSchema[] = [
  {
    name: "entity",
    selector: { entity: { domain: ALARM_CONTROl_PANEL_ENTITY_DOMAINS } },
  },
  NAME_SCHEMA,
  {
    name: "icon",
    selector: { icon: {} },
    context: { icon_entity: "entity" },
  },
  ...computeAppearanceFormSchema(),
  {
    name: "states",
    selector: {
      select: {
        mode: "list",
        multiple: true,
        options: states,
        translation_key: "states",
      },
    },
  },
  ...computeActionsFormSchema(actions),
];

@customElement(ALARM_CONTROl_PANEL_CARD_EDITOR_NAME)
export class SwitchCardEditor
  extends MushroomBaseElement
  implements LovelaceCardEditor
{
  @state() private _config?: AlarmControlPanelCardConfig;

  public setConfig(config: AlarmControlPanelCardConfig): void {
    assert(config, alarmControlPanelCardCardConfigStruct);
    this._config = config;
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
        .localizeValue=${this._translations.localizeValue}
        @value-changed=${this._valueChanged}
      ></ha-form>
    `;
  }

  private _translations = new EditorTranslationsController(
    this,
    "card.alarm-control-panel"
  );

  private _valueChanged(ev: CustomEvent): void {
    fireEvent(this, "config-changed", { config: ev.detail.value });
  }
}
