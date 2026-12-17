import { html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import { assert } from "superstruct";
import { LovelaceCardEditor, fireEvent } from "../../ha";
import { ALIGNMENTS } from "../../shared/config/appearance-config";
import { MushroomBaseElement } from "../../utils/base-element";
import { EditorTranslationsController } from "../../utils/form/editor-translations";
import { HaFormSchema } from "../../utils/form/ha-form";
import { UiAction } from "../../utils/form/ha-selector";
import { TITLE_CARD_EDITOR_NAME } from "./const";
import { TitleCardConfig, titleCardConfigStruct } from "./title-card-config";

const actions: UiAction[] = ["navigate", "url", "perform-action", "none"];
const SCHEMA: HaFormSchema[] = [
  {
    name: "title",
    selector: { template: {} },
  },
  {
    name: "subtitle",
    selector: { template: {} },
  },
  {
    name: "alignment",
    selector: {
      select: {
        options: ALIGNMENTS,
        mode: "dropdown",
        translation_key: "alignment",
      },
    },
  },
  {
    name: "title_tap_action",
    selector: { ui_action: { actions } },
  },
  {
    name: "subtitle_tap_action",
    selector: { ui_action: { actions } },
  },
];

@customElement(TITLE_CARD_EDITOR_NAME)
export class TitleCardEditor
  extends MushroomBaseElement
  implements LovelaceCardEditor
{
  @state() private _config?: TitleCardConfig;

  public setConfig(config: TitleCardConfig): void {
    assert(config, titleCardConfigStruct);
    this._config = config;
  }

  private _translations = new EditorTranslationsController(this, "card.title");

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
