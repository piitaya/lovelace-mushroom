import { html, LitElement, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { fireEvent, HomeAssistant } from "../../../ha";
import { computeActionsFormSchema } from "../../../shared/config/actions-config";
import { EditorTranslationsController } from "../../../utils/form/editor-translations";
import { HaFormSchema } from "../../../utils/form/ha-form";
import { computeChipEditorComponentName } from "../../../utils/lovelace/chip/chip-element";
import { TemplateChipConfig } from "../../../utils/lovelace/chip/types";
import { LovelaceChipEditor } from "../../../utils/lovelace/types";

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
    name: "picture",
    selector: { template: {} },
  },
  {
    name: "content",
    selector: { template: {} },
  },
  ...computeActionsFormSchema(),
];

@customElement(computeChipEditorComponentName("template"))
export class EntityChipEditor extends LitElement implements LovelaceChipEditor {
  @property({ attribute: false }) public hass?: HomeAssistant;

  @state() private _config?: TemplateChipConfig;

  public setConfig(config: TemplateChipConfig): void {
    this._config = config;
  }

  private _translations = new EditorTranslationsController(
    this,
    "card.template"
  );

  private get _computeLabel() {
    const { computeLabel, computeHelper } = this._translations;
    return (schema: HaFormSchema) => {
      const label = computeLabel(schema);
      if (schema.name === "entity") {
        return `${label} (${computeHelper(schema)})`;
      }
      return label;
    };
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
        .computeLabel=${this._computeLabel}
        @value-changed=${this._valueChanged}
      ></ha-form>
    `;
  }

  private _valueChanged(ev: CustomEvent): void {
    fireEvent(this, "config-changed", { config: ev.detail.value });
  }
}
