import { HassEntity } from "home-assistant-js-websocket";
import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  noChange,
  PropertyValues,
  TemplateResult,
} from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { HomeAssistant, isActive, isAvailable } from "../../../ha";
import "../../../shared/slider";
import { computePercentageStep, getPercentage } from "../utils";

@customElement("mushroom-fan-percentage-control")
export class FanPercentageControl extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;

  @property({ attribute: false }) public entity!: HassEntity;

  @state() private _preview?: number;

  private _pending?: { state: string; percentage?: number };

  onChange(e: CustomEvent<{ value: number }>): void {
    const value = e.detail.value;
    const percentage = getPercentage(this.entity);
    const pending =
      value === percentage
        ? undefined
        : { state: this.entity.state, percentage };
    this._setPreview(pending ? value : undefined, pending);
    this.hass
      .callService("fan", "set_percentage", {
        entity_id: this.entity.entity_id,
        percentage: value,
      })
      .catch(() => {
        if (pending && this._pending === pending) this._setPreview();
      });
  }

  onCurrentChange(e: CustomEvent<{ value?: number }>): void {
    this._setPreview(e.detail.value);
  }

  protected willUpdate(changedProperties: PropertyValues<this>): void {
    const previous = changedProperties.get("entity");
    if (
      previous &&
      (previous.entity_id !== this.entity.entity_id ||
        !isAvailable(this.entity) ||
        (this._pending &&
          (this.entity.state !== this._pending.state ||
            getPercentage(this.entity) !== this._pending.percentage)))
    ) {
      this._setPreview();
    }
  }

  private _setPreview(
    value?: number,
    pending?: { state: string; percentage?: number }
  ): void {
    this._pending = pending;
    this._preview = value;
    this.dispatchEvent(
      new CustomEvent("current-change", { detail: { value } })
    );
  }

  protected render(): TemplateResult {
    // The slider owns the pointer position until the drag ends.
    const percentage =
      this._preview !== undefined && !this._pending
        ? noChange
        : (this._preview ?? getPercentage(this.entity));

    return html`
      <mushroom-slider
        .value=${percentage}
        .disabled=${!isAvailable(this.entity)}
        .inactive=${!isActive(this.entity)}
        .showActive=${true}
        @change=${this.onChange}
        @current-change=${this.onCurrentChange}
        step=${computePercentageStep(this.entity)}
      ></mushroom-slider>
    `;
  }

  static get styles(): CSSResultGroup {
    return css`
      :host {
        --slider-color: rgb(var(--rgb-state-fan));
        --slider-bg-color: rgba(var(--rgb-state-fan), 0.2);
      }
      mushroom-slider {
        --main-color: var(--slider-color);
        --bg-color: var(--slider-bg-color);
      }
    `;
  }
}
