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
import { VACUUM_CARD_EDITOR_NAME, VACUUM_ENTITY_DOMAINS } from "./const";
import {
  VACUUM_COMMANDS,
  VacuumCardConfig,
  vacuumCardConfigStruct,
} from "./vacuum-card-config";

const computeSchema = memoizeOne((localize: LocalizeFunc): HaFormSchema[] => [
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
        options: VACUUM_COMMANDS.map((command) => ({
          value: command,
          label: localize(`ui.dialogs.more_info_control.vacuum.${command}`),
        })),
        translation_key: "commands",
      },
    },
  },
  ...computeActionsFormSchema(),
]);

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

  private _translations = editorTranslations(() => this.hass, "card.vacuum");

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
