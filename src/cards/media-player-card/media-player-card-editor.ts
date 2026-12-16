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
import {
  MEDIA_PLAYER_CARD_EDITOR_NAME,
  MEDIA_PLAYER_ENTITY_DOMAINS,
} from "./const";
import {
  MEDIA_LAYER_MEDIA_CONTROLS,
  MEDIA_PLAYER_VOLUME_CONTROLS,
  MediaPlayerCardConfig,
  mediaPlayerCardConfigStruct,
} from "./media-player-card-config";

const SCHEMA: HaFormSchema[] = [
  {
    name: "entity",
    selector: { entity: { domain: MEDIA_PLAYER_ENTITY_DOMAINS } },
  },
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
  {
    type: "grid",
    name: "",
    schema: [
      { name: "use_media_info", selector: { boolean: {} } },
      { name: "show_volume_level", selector: { boolean: {} } },
    ],
  },
  {
    type: "grid",
    name: "",
    schema: [
      {
        name: "volume_controls",
        selector: {
          select: {
            options: MEDIA_PLAYER_VOLUME_CONTROLS,
            mode: "list",
            multiple: true,
            translation_key: "volume_controls",
          },
        },
      },
      {
        name: "media_controls",
        selector: {
          select: {
            options: MEDIA_LAYER_MEDIA_CONTROLS,
            mode: "list",
            multiple: true,
            translation_key: "media_controls",
          },
        },
      },
      { name: "collapsible_controls", selector: { boolean: {} } },
    ],
  },
  ...computeActionsFormSchema(),
];

@customElement(MEDIA_PLAYER_CARD_EDITOR_NAME)
export class MediaCardEditor
  extends MushroomBaseElement
  implements LovelaceCardEditor
{
  @state() private _config?: MediaPlayerCardConfig;

  public setConfig(config: MediaPlayerCardConfig): void {
    assert(config, mediaPlayerCardConfigStruct);
    this._config = config;
  }

  private _translations = new EditorTranslationsController(
    this,
    "card.media-player"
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
        .localizeValue=${this._translations.localizeValue}
        @value-changed=${this._valueChanged}
      ></ha-form>
    `;
  }

  private _valueChanged(ev: CustomEvent): void {
    fireEvent(this, "config-changed", { config: ev.detail.value });
  }
}
