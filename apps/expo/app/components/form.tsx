import { useState } from "react";
import {
  ComponentBehaviourSheet,
  ComponentBehaviourSwitch,
} from "@/components/component-behaviour";
import { FormPreview } from "@/components/previews";
import { ScreenScrollView } from "@/components/screen";

export default function FormScreen() {
  const [invalid, setInvalid] = useState(false);
  const [disabled, setDisabled] = useState(false);

  return (
    <>
      <ScreenScrollView
        automaticallyAdjustKeyboardInsets
        contentContainerClassName="p-4 pb-24"
        keyboardShouldPersistTaps="handled"
      >
        <FormPreview disabled={disabled} invalid={invalid} />
      </ScreenScrollView>
      <ComponentBehaviourSheet>
        <ComponentBehaviourSwitch onValueChange={setInvalid} value={invalid}>
          Show email error
        </ComponentBehaviourSwitch>
        <ComponentBehaviourSwitch onValueChange={setDisabled} value={disabled}>
          Disabled
        </ComponentBehaviourSwitch>
      </ComponentBehaviourSheet>
    </>
  );
}
