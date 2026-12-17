import { html, LitElement, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { fireEvent, HomeAssistant } from "../../../ha";
import { computeActionsFormSchema } from "../../../shared/config/actions-config";
import { EditorTranslationsController } from "../../../utils/form/editor-translations";
import { HaFormSchema } from "../../../utils/form/ha-form";
import { UiAction } from "../../../utils/form/ha-selector";
import { NAME_SCHEMA } from "../../../utils/form/name-schema";
import { INFOS } from "../../../utils/info";
import { computeChipEditorComponentName } from "../../../utils/lovelace/chip/chip-element";
import { AlarmControlPanelChipConfig } from "../../../utils/lovelace/chip/types";
import { LovelaceChipEditor } from "../../../utils/lovelace/types";
import { ALARM_CONTROl_PANEL_ENTITY_DOMAINS } from "../../alarm-control-panel-card/const";

const actions: UiAction[] = [
  "more-info",
  "navigate",
  "url",
  "perform-action",
  "assist",
  "none",
];

const SCHEMA: HaFormSchema[] = [
  {
    name: "entity",
    selector: { entity: { domain: ALARM_CONTROl_PANEL_ENTITY_DOMAINS } },
  },
  NAME_SCHEMA,
  {
    name: "content_info",
    selector: {
      select: {
        options: INFOS,
        mode: "dropdown",
        translation_key: "info",
      },
    },
  },
  {
    name: "icon",
    selector: { icon: {} },
    context: { icon_entity: "entity" },
  },
  ...computeActionsFormSchema(actions),
];

@customElement(computeChipEditorComponentName("alarm-control-panel"))
export class AlarmControlPanelChipEditor
  extends LitElement
  implements LovelaceChipEditor
{
  @property({ attribute: false }) public hass?: HomeAssistant;

  @state() private _config?: AlarmControlPanelChipConfig;

  public setConfig(config: AlarmControlPanelChipConfig): void {
    this._config = config;
  }

  private _translations = new EditorTranslationsController(this);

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
        @value-changed=${this._valueChanged}
      ></ha-form>
    `;
  }

  private _valueChanged(ev: CustomEvent): void {
    fireEvent(this, "config-changed", { config: ev.detail.value });
  }
}
