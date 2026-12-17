import { HassEntity } from "home-assistant-js-websocket";
import { css, CSSResultGroup, html, LitElement, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { HomeAssistant } from "../../../ha";
import { getCurrentOption, getOptions } from "../utils";

@customElement("mushroom-select-option-control")
export class SelectOptionControl extends LitElement {
  @property() public hass!: HomeAssistant;

  @property({ attribute: false }) public entity!: HassEntity;

  @property() public icon?: string;

  _selectChanged(ev) {
    const value: string | undefined = ev.detail.item.value;

    const currentValue = getCurrentOption(this.entity);

    if (value && value !== currentValue) {
      this._setValue(value);
    }
  }

  _setValue(option) {
    const entityId = this.entity.entity_id;
    const domain = entityId.split(".")[0];

    this.hass.callService(domain, "select_option", {
      entity_id: this.entity.entity_id,
      option: option,
    });
  }

  private _renderIcon() {
    return this.icon
      ? html`<ha-icon slot="icon" .icon=${this.icon}></ha-icon>`
      : nothing;
  }

  render() {
    const value = getCurrentOption(this.entity);

    const options = getOptions(this.entity);

    return html`
      <ha-control-select-menu
        show-arrow
        hide-label
        .hass=${this.hass}
        .value=${value ?? ""}
        .options=${options.map((option) => ({
          value: option,
          label: this.hass.formatEntityState(this.entity, option),
        }))}
        @wa-select=${this._selectChanged}
      >
        ${this._renderIcon()}
      </ha-control-select-menu>
    `;
  }

  static get styles(): CSSResultGroup {
    return css`
      :host {
        display: flex;
        height: 100%;
        align-items: center;
      }
      ha-control-select-menu {
        width: 100%;
        --control-select-menu-height: var(--control-height);
        --control-select-menu-border-radius: var(--control-border-radius);
      }
    `;
  }
}
