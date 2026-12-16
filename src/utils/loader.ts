// Only the tile card editor loads the card features editor before Home Assistant 2027.1
export const loadCardFeaturesEditor = () => {
  if (!customElements.get("hui-card-features-editor")) {
    (customElements.get("hui-tile-card") as any)?.getConfigElement();
  }
};

export const loadCustomElement = async <T = any>(name: string) => {
  let Component = customElements.get(name) as T;
  if (Component) {
    return Component;
  }
  await customElements.whenDefined(name);
  return customElements.get(name) as T;
};
