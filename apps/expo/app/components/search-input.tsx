import { useState } from "react";
import {
  ComponentBehaviourSheet,
  ComponentBehaviourSwitch,
} from "@/components/component-behaviour";
import { SearchInputPreview } from "@/components/previews";
import { ScreenScrollView } from "@/components/screen";

export default function SearchInputScreen() {
  const [disabled, setDisabled] = useState(false);
  return (
    <>
      <ScreenScrollView
        contentContainerClassName="p-4"
        keyboardShouldPersistTaps="handled"
      >
        <SearchInputPreview disabled={disabled} />
      </ScreenScrollView>
      <ComponentBehaviourSheet>
        <ComponentBehaviourSwitch onValueChange={setDisabled} value={disabled}>
          Disabled
        </ComponentBehaviourSwitch>
      </ComponentBehaviourSheet>
    </>
  );
}
