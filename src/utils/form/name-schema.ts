import { HaFormSchema } from "./ha-form";

export const NAME_SCHEMA: HaFormSchema = {
  name: "name",
  selector: { entity_name: {} },
  context: { entity: "entity" },
};
