import { hsv, rgb } from "culori";
import { HassEntity } from "home-assistant-js-websocket";
import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  PropertyValues,
  TemplateResult,
  unsafeCSS,
} from "lit";
import { customElement, property } from "lit/decorators.js";
import { HomeAssistant, isActive, isAvailable } from "../../../ha";
import "../../../shared/slider";

const GRADIENT = [
  [0, "#f00"],
  [0.17, "#ff0"],
  [0.33, "#0f0"],
  [0.5, "#0ff"],
  [0.66, "#00f"],
  [0.83, "#f0f"],
  [1, "#f00"],
];

@customElement("mushroom-light-color-control")
export class LightColorControl extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;

  @property({ attribute: false }) public entity!: HassEntity;

  // Position picked on the slider, shown until the light reports another color.
  private _percent?: number;

  _percentToRGB(percent: number): number[] {
    const rgbColor = rgb({
      mode: "hsv" as const,
      h: 360 * percent,
      s: 1,
      v: 1,
    });
    if (rgbColor) {
      return [
        Math.round(rgbColor.r * 255),
        Math.round(rgbColor.g * 255),
        Math.round(rgbColor.b * 255),
      ];
    }
    return [0, 0, 0];
  }

  _rgbToPercent(rgb: number[]): number {
    const hsvColor = hsv({
      mode: "rgb",
      r: rgb[0] / 255,
      g: rgb[1] / 255,
      b: rgb[2] / 255,
    });
    return (hsvColor?.h || 0) / 360;
  }

  // Undefined when the light is off or unavailable.
  private get _entityPercent(): number | undefined {
    const color = this.entity.attributes.rgb_color;
    return color ? this._rgbToPercent(color) * 100 : undefined;
  }

  protected willUpdate(changedProperties: PropertyValues): void {
    super.willUpdate(changedProperties);
    const oldEntity: HassEntity | undefined = changedProperties.get("entity");
    if (this._percent === undefined || !oldEntity) return;

    const oldColor = oldEntity.attributes.rgb_color;
    const color = this.entity.attributes.rgb_color;
    if (String(color) === String(oldColor)) return;

    const percent = this._entityPercent;
    if (percent !== undefined) {
      const gap = Math.abs(percent - this._percent);
      // Red is at both ends of the slider.
      if (Math.min(gap, 100 - gap) < 1) return;
    }
    this._percent = undefined;
  }

  onChange(e: CustomEvent<{ value: number }>): void {
    const value = e.detail.value;
    this._percent = value;

    const rgb_color = this._percentToRGB(value / 100);

    if (rgb_color.length === 3) {
      this.hass.callService("light", "turn_on", {
        entity_id: this.entity.entity_id,
        rgb_color,
      });
    }
  }

  protected render(): TemplateResult {
    return html`
      <mushroom-slider
        .value=${this._percent ?? this._entityPercent}
        .disabled=${!isAvailable(this.entity)}
        .inactive=${!isActive(this.entity)}
        .min=${0}
        .max=${100}
        .showIndicator=${true}
        @change=${this.onChange}
      ></mushroom-slider>
    `;
  }

  static get styles(): CSSResultGroup {
    const gradient = GRADIENT.map(
      ([stop, color]) => `${color} ${(stop as number) * 100}%`
    ).join(", ");
    return css`
      mushroom-slider {
        --gradient: -webkit-linear-gradient(left, ${unsafeCSS(gradient)});
      }
    `;
  }
}
