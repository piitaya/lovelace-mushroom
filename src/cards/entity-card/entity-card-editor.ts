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
import { ENTITY_CARD_EDITOR_NAME } from "./const";
import { EntityCardConfig, entityCardConfigStruct } from "./entity-card-config";

const SCHEMA: HaFormSchema[] = [
  { name: "entity", selector: { entity: {} } },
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
  ...computeActionsFormSchema(),
];

@customElement(ENTITY_CARD_EDITOR_NAME)
export class EntityCardEditor
  extends MushroomBaseElement
  implements LovelaceCardEditor
{
  @state() private _config?: EntityCardConfig;

  public setConfig(config: EntityCardConfig): void {
    assert(config, entityCardConfigStruct);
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
