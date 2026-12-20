package com.margelo.nitro.tetraprimitives

import com.margelo.nitro.renderer.HybridViewControllerSpec

class HybridHeaderActions : HybridHeaderActionsSpec() {
  companion object : HybridHeaderActionsSpec.Companion {
    override fun setRightBarButton(
      viewController: HybridViewControllerSpec,
      sfSymbol: String,
      accessibilityLabel: String,
      onPress: () -> Unit
    ) {
      // Android navigation bar actions are rendered in-screen via ThemeToggle fallback.
    }

    override fun clearRightBarButton(viewController: HybridViewControllerSpec) {
      // No-op on Android.
    }
  }
}
