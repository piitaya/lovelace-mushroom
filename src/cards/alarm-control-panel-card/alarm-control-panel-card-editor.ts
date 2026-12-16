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

const computeSchema = memoizeOne((localize: LocalizeFunc): HaFormSchema[] => [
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
    type: "multi_select",
    name: "states",
    options: states.map((state) => [
      state,
      localize(`ui.card.alarm_control_panel.${state.replace("armed", "arm")}`),
    ]) as [string, string][],
  },
  ...computeActionsFormSchema(actions),
]);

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

    const schema = computeSchema(this.hass!.localize);

    return html`
      <ha-form
        .hass=${this.hass}
        .data=${this._config}
        .schema=${schema}
        .computeLabel=${this._computeLabel}
        .localizeValue=${this._translations.localizeValue}
        @value-changed=${this._valueChanged}
      ></ha-form>
    `;
  }

  private _translations = editorTranslations(() => this.hass);

  private _computeLabel = (schema: HaFormSchema) =>
    schema.name === "states"
      ? this.hass!.localize(
          "ui.panel.lovelace.editor.card.alarm-panel.available_states"
        )
      : this._translations.computeLabel(schema);

  private _valueChanged(ev: CustomEvent): void {
    fireEvent(this, "config-changed", { config: ev.detail.value });
  }
}
