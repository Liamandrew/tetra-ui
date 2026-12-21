package com.margelo.nitro.tetraprimitives

import android.graphics.Color
import android.view.Gravity
import android.widget.LinearLayout
import android.widget.TextView
import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState

class HybridNativeSegmentedControl
private constructor(
  private val container: LinearLayout,
  override val nativeState: ViewState,
) : HybridNativeSegmentedControlSpec(), NativeView, ViewOperations by nativeState {
  override var onChange: ((Double) -> Unit)? = null

  override var values: Array<String> = emptyArray()
    set(next) {
      field = next
      rebuildSegments()
    }

  override var selectedIndex: Double = 0.0
    set(next) {
      field = next
      updateSelectionStyles()
    }

  override var disabled: Boolean = false
    set(next) {
      field = next
      container.isEnabled = !next
      container.alpha = if (next) 0.5f else 1f
    }

  override var tintColor: Double? = null

  init {
    nativeState.bind(this)
  }

  private fun rebuildSegments() {
    container.removeAllViews()
    values.forEachIndexed { index, title ->
      val label = TextView(AndroidHost.context).apply {
        text = title
        gravity = Gravity.CENTER
        setPadding(16, 12, 16, 12)
        layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.MATCH_PARENT, 1f)
        setOnClickListener {
          if (disabled) return@setOnClickListener
          selectedIndex = index.toDouble()
          onChange?.invoke(index.toDouble())
        }
      }
      container.addView(label)
    }
    updateSelectionStyles()
  }

  private fun updateSelectionStyles() {
    val activeIdx = selectedIndex.toInt()
    for (i in 0 until container.childCount) {
      val child = container.getChildAt(i) as? TextView ?: continue
      val isSelected = i == activeIdx
      child.setBackgroundColor(if (isSelected) Color.WHITE else Color.TRANSPARENT)
      child.setTextColor(if (isSelected) Color.BLACK else Color.DKGRAY)
    }
  }

  companion object : HybridNativeSegmentedControlSpec.Companion {
    override fun constructor(): HybridNativeSegmentedControl {
      val view = LinearLayout(AndroidHost.context).apply {
        orientation = LinearLayout.HORIZONTAL
      }
      return HybridNativeSegmentedControl(view, ViewState(view))
    }
  }
}
