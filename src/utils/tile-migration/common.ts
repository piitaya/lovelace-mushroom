import {
  ActionConfig,
  EntityContent,
  EntityContentPart,
  EntityNameItem,
  LovelaceCardConfig,
} from "../../ha";
import { LovelaceCardFeatureConfig } from "../../ha/panels/lovelace/card-features/types";
import { Info } from "../info";

export interface TileCardConfig extends LovelaceCardConfig {
  type: "tile";
  entity?: string;
  primary?: EntityContent;
  secondary?: EntityContent;
  icon?: string;
  color?: string;
  show_entity_picture?: boolean;
  vertical?: boolean;
  tap_action?: ActionConfig;
  hold_action?: ActionConfig;
  double_tap_action?: ActionConfig;
  icon_tap_action?: ActionConfig;
  icon_hold_action?: ActionConfig;
  icon_double_tap_action?: ActionConfig;
  features?: LovelaceCardFeatureConfig[];
}

/**
 * Wrap multiple features in a compact combine feature so they display
 * as a single row with a toggle button. If there is only one feature
 * (or none), returns the array unchanged.
 */
export function wrapInCombine(
  features: LovelaceCardFeatureConfig[]
): LovelaceCardFeatureConfig[] {
  if (features.length <= 1) return features;
  return [
    {
      type: "custom:mushroom-combine-card-feature",
      layout: "compact",
      features,
    },
  ];
}

const DEFAULT_NAME_CONTENT: EntityContentPart[] = [
  { type: "name", name: "parent_device" },
  { type: "name", name: "device" },
  { type: "name", name: "entity" },
];

function nameToContent(
  name: string | EntityNameItem | EntityNameItem[]
): EntityContent {
  if (typeof name === "string") return name;
  return (Array.isArray(name) ? name : [name]).map((item) =>
    item.type === "text"
      ? { type: "text", text: item.text }
      : { type: "name", name: item.type }
  );
}

function infoToContent(
  info: Info,
  name: string | EntityNameItem | EntityNameItem[] | undefined
): EntityContent {
  switch (info) {
    case "name":
      return name ? nameToContent(name) : DEFAULT_NAME_CONTENT;
    case "state":
      return [{ type: "state" }];
    case "last-changed":
      return [{ type: "state", state: "last_changed" }];
    case "last-updated":
      return [{ type: "state", state: "last_updated" }];
    case "none":
      return [];
  }
}

/**
 * Migrate common mushroom card config fields to native tile card config.
 *
 * Mapped:
 *   entity         → entity
 *   name           → primary or secondary, wherever the name is shown
 *   primary_info   → primary
 *   secondary_info → secondary
 *   icon           → icon (when icon_type is "icon" or default)
 *   icon_type      → show_entity_picture (when "entity-picture")
 *   icon_color     → color
 *   layout         → vertical (when "vertical")
 *   tap_action     → tap_action
 *   hold_action    → hold_action
 *   double_tap_action → double_tap_action
 *
 * Not mapped:
 *   fill_container - handled by grid_options in tile card
 *   icon_type:"none" - tile card always shows an icon
 */
export function migrateCommonConfig(
  config: LovelaceCardConfig
): TileCardConfig {
  const result: TileCardConfig = {
    type: "tile",
  };

  // Dashboard options that belong to the card slot rather than the card itself
  if (config.grid_options) result.grid_options = config.grid_options;
  if (config.layout_options) result.layout_options = config.layout_options;
  if (config.view_layout) result.view_layout = config.view_layout;
  if (config.visibility) result.visibility = config.visibility;

  if (config.entity) result.entity = config.entity;

  // Icon
  if (config.icon_type === "entity-picture") {
    result.show_entity_picture = true;
  } else if (config.icon_type !== "none" && config.icon) {
    result.icon = config.icon;
  }

  // Color
  if (config.icon_color) result.color = config.icon_color;

  // Layout
  if (config.layout === "vertical") result.vertical = true;

  // Mushroom "state" keeps the tile default secondary, which adds domain
  // content like brightness or position.
  const primaryInfo: Info = config.primary_info ?? "name";
  const secondaryInfo: Info = config.secondary_info ?? "state";
  if (primaryInfo !== "name" || config.name) {
    result.primary = infoToContent(primaryInfo, config.name);
  }
  if (secondaryInfo !== "state") {
    result.secondary = infoToContent(secondaryInfo, config.name);
  }

  // Actions
  if (config.tap_action) result.tap_action = config.tap_action;
  if (config.hold_action) result.hold_action = config.hold_action;
  if (config.double_tap_action)
    result.double_tap_action = config.double_tap_action;

  return result;
}
