import { html, LitElement, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { assert } from "superstruct";
import { fireEvent, LovelaceBadgeEditor, type HomeAssistant } from "../../ha";
import { EditorTranslationsController } from "../../utils/form/editor-translations";
import { HaFormSchema } from "../../utils/form/ha-form";
import {
  TemplateBadgeConfig,
  templateBadgeConfigStruct,
} from "./template-badge-config";

const SCHEMA = [
  {
    name: "context",
    flatten: true,
    type: "expandable",
    icon: "mdi:shape",
    schema: [
      { name: "entity", selector: { entity: {} } },
      { name: "area", selector: { area: {} } },
    ],
  },
  {
    name: "content",
    flatten: true,
    type: "expandable",
    icon: "mdi:text-short",
    schema: [
      { name: "label", selector: { template: {} } },
      { name: "content", selector: { template: {} } },
      { name: "color", selector: { template: {} } },
      { name: "icon", selector: { template: {} } },
      { name: "picture", selector: { template: {} } },
    ],
  },
  {
    name: "interactions",
    type: "expandable",
    flatten: true,
    icon: "mdi:gesture-tap",
    schema: [
      {
        name: "tap_action",
        selector: {
          ui_action: {
            default_action: "none",
          },
        },
      },
      {
        name: "",
        type: "optional_actions",
        flatten: true,
        schema: (["hold_action", "double_tap_action"] as const).map(
          (action) => ({
            name: action,
            selector: {
              ui_action: {
                default_action: "none" as const,
              },
            },
          })
        ),
      },
    ],
  },
] as const satisfies readonly HaFormSchema[];

@customElement("mushroom-template-badge-editor")
export class MushroomTemplateBadgeEditor
  extends LitElement
  implements LovelaceBadgeEditor
{
  @property({ attribute: false }) public hass!: HomeAssistant;

  @state() private _config?: TemplateBadgeConfig;

  public setConfig(config: TemplateBadgeConfig): void {
    assert(config, templateBadgeConfigStruct);
    this._config = config;
  }

  private _translations = new EditorTranslationsController(
    this,
    "badge.template"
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
        .computeHelper=${this._translations.computeHelper}
        @value-changed=${this._valueChanged}
      ></ha-form>
    `;
  }

  private _valueChanged(ev: CustomEvent): void {
    fireEvent(this, "config-changed", { config: ev.detail.value });
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "mushroom-template-badge-editor": MushroomTemplateBadgeEditor;
  }
}
