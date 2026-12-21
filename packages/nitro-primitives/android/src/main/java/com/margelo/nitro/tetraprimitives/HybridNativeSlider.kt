package com.margelo.nitro.tetraprimitives

import android.content.res.ColorStateList
import android.widget.SeekBar
import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState
import kotlin.math.roundToInt

private fun sliderRgbaToArgb(rgba: Double): Int {
  val value = rgba.toLong() and 0xFFFFFFFFL
  val r = ((value shr 24) and 0xFFL).toInt()
  val g = ((value shr 16) and 0xFFL).toInt()
  val b = ((value shr 8) and 0xFFL).toInt()
  val a = (value and 0xFFL).toInt()
  return (a shl 24) or (r shl 16) or (g shl 8) or b
}

class HybridNativeSlider
private constructor(
  private val seekBar: SeekBar,
  override val nativeState: ViewState,
) : HybridNativeSliderSpec(), NativeView, ViewOperations by nativeState {
  private var isUpdatingFromNative = false

  override var onValueChange: ((Double) -> Unit)? = null

  override var min: Double = 0.0
    set(next) {
      field = next
      syncRange()
    }

  override var max: Double = 100.0
    set(next) {
      field = next
      syncRange()
    }

  override var step: Double = 1.0
    set(next) {
      field = next
      syncRange()
    }

  override var value: Double = 0.0
    set(next) {
      field = next
      if (!isUpdatingFromNative) {
        syncProgress()
      }
    }

  override var disabled: Boolean = false
    set(next) {
      field = next
      seekBar.isEnabled = !next
    }

  override var tintColor: Double? = null
    set(next) {
      field = next
      val list = next?.let { ColorStateList.valueOf(sliderRgbaToArgb(it)) }
      seekBar.progressTintList = list
      seekBar.thumbTintList = list
    }

  init {
    nativeState.bind(this)
    syncRange()
    seekBar.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
      override fun onProgressChanged(bar: SeekBar?, progress: Int, fromUser: Boolean) {
        if (!fromUser) return
        val nextValue = progressToValue(progress)
        isUpdatingFromNative = true
        value = nextValue
        isUpdatingFromNative = false
        onValueChange?.invoke(nextValue)
      }

      override fun onStartTrackingTouch(bar: SeekBar?) {}
      override fun onStopTrackingTouch(bar: SeekBar?) {}
    })
  }

  private fun totalSteps(): Int {
    val span = (max - min).coerceAtLeast(0.0)
    if (step <= 0.0) return 100
    return (span / step).roundToInt().coerceAtLeast(1)
  }

  private fun progressToValue(progress: Int): Double {
    val steps = totalSteps()
    if (step <= 0.0) {
      return min + (max - min) * (progress.toDouble() / steps.toDouble())
    }
    return (min + progress * step).coerceIn(min, max)
  }

  private fun syncRange() {
    seekBar.max = totalSteps()
    syncProgress()
  }

  private fun syncProgress() {
    val steps = totalSteps()
    val span = (max - min).coerceAtLeast(1e-6)
    val ratio = ((value - min) / span).coerceIn(0.0, 1.0)
    seekBar.progress = (ratio * steps).roundToInt()
  }

  companion object : HybridNativeSliderSpec.Companion {
    override fun constructor(): HybridNativeSlider {
      val view = SeekBar(AndroidHost.context)
      return HybridNativeSlider(view, ViewState(view))
    }
  }
}
