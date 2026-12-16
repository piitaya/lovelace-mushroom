import { html, LitElement, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { fireEvent, HomeAssistant } from "../../../ha";
import { computeActionsFormSchema } from "../../../shared/config/actions-config";
import { EditorTranslationsController } from "../../../utils/form/editor-translations";
import { HaFormSchema } from "../../../utils/form/ha-form";
import { NAME_SCHEMA } from "../../../utils/form/name-schema";
import { INFOS } from "../../../utils/info";
import { computeChipEditorComponentName } from "../../../utils/lovelace/chip/chip-element";
import { EntityChipConfig } from "../../../utils/lovelace/chip/types";
import { LovelaceChipEditor } from "../../../utils/lovelace/types";

const SCHEMA: HaFormSchema[] = [
  { name: "entity", selector: { entity: {} } },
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
  { name: "use_entity_picture", selector: { boolean: {} } },
  ...computeActionsFormSchema(),
];

@customElement(computeChipEditorComponentName("entity"))
export class EntityChipEditor extends LitElement implements LovelaceChipEditor {
  @property({ attribute: false }) public hass?: HomeAssistant;

  @state() private _config?: EntityChipConfig;

  public setConfig(config: EntityChipConfig): void {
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
        .localizeValue=${this._translations.localizeValue}
        @value-changed=${this._valueChanged}
      ></ha-form>
    `;
  }

  private _valueChanged(ev: CustomEvent): void {
    fireEvent(this, "config-changed", { config: ev.detail.value });
  }
}
