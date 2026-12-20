package com.margelo.nitro.tetraprimitives

import android.content.res.ColorStateList
import android.widget.Switch
import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState

private fun rgbaToArgb(rgba: Double): Int {
  val value = rgba.toLong() and 0xFFFFFFFFL
  val r = ((value shr 24) and 0xFFL).toInt()
  val g = ((value shr 16) and 0xFFL).toInt()
  val b = ((value shr 8) and 0xFFL).toInt()
  val a = (value and 0xFFL).toInt()
  return (a shl 24) or (r shl 16) or (g shl 8) or b
}

class HybridNativeSwitch
private constructor(
  private val switchView: Switch,
  override val nativeState: ViewState,
) : HybridNativeSwitchSpec(), NativeView, ViewOperations by nativeState {
  private var isUpdatingFromNative = false

  override var onValueChange: ((Boolean) -> Unit)? = null

  override var value: Boolean = false
    set(next) {
      field = next
      if (!isUpdatingFromNative && switchView.isChecked != next) {
        switchView.isChecked = next
      }
    }

  override var disabled: Boolean = false
    set(next) {
      field = next
      switchView.isEnabled = !next
    }

  override var onTintColor: Double? = null
    set(next) {
      field = next
      switchView.trackTintList = next?.let { ColorStateList.valueOf(rgbaToArgb(it)) }
    }

  override var thumbTintColor: Double? = null
    set(next) {
      field = next
      switchView.thumbTintList = next?.let { ColorStateList.valueOf(rgbaToArgb(it)) }
    }

  init {
    nativeState.bind(this)
    switchView.setOnCheckedChangeListener { _, isChecked ->
      isUpdatingFromNative = true
      value = isChecked
      isUpdatingFromNative = false
      onValueChange?.invoke(isChecked)
    }
  }

  companion object : HybridNativeSwitchSpec.Companion {
    override fun constructor(): HybridNativeSwitch {
      val view = Switch(AndroidHost.context)
      return HybridNativeSwitch(view, ViewState(view))
    }
  }
}
