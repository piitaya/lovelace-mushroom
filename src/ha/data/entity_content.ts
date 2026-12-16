export type EntityContentPart =
  | {
      type: "name";
      name: "entity" | "device" | "parent_device" | "area" | "floor";
    }
  | {
      type: "state";
      state?:
        | "last_changed"
        | "last_updated"
        | "remaining_time"
        | "install_status";
    }
  | { type: "attribute"; attribute: string }
  | { type: "text"; text: string };

export type EntityContent = false | string | EntityContentPart[];
