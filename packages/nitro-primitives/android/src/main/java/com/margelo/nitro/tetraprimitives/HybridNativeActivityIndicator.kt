package com.margelo.nitro.tetraprimitives

import android.content.res.ColorStateList
import android.view.View
import android.widget.ProgressBar
import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState

private fun indicatorRgbaToArgb(rgba: Double): Int {
  val value = rgba.toLong() and 0xFFFFFFFFL
  val r = ((value shr 24) and 0xFFL).toInt()
  val g = ((value shr 16) and 0xFFL).toInt()
  val b = ((value shr 8) and 0xFFL).toInt()
  val a = (value and 0xFFL).toInt()
  return (a shl 24) or (r shl 16) or (g shl 8) or b
}

class HybridNativeActivityIndicator
private constructor(
  private val progressBar: ProgressBar,
  override val nativeState: ViewState,
) : HybridNativeActivityIndicatorSpec(), NativeView, ViewOperations by nativeState {
  override var animating: Boolean = true
    set(next) {
      field = next
      progressBar.visibility = if (next) View.VISIBLE else View.INVISIBLE
    }

  override var size: ActivityIndicatorSize = ActivityIndicatorSize.SMALL

  override var color: Double? = null
    set(next) {
      field = next
      progressBar.indeterminateTintList = next?.let { ColorStateList.valueOf(indicatorRgbaToArgb(it)) }
    }

  init {
    nativeState.bind(this)
  }

  companion object : HybridNativeActivityIndicatorSpec.Companion {
    override fun constructor(): HybridNativeActivityIndicator {
      val view = ProgressBar(AndroidHost.context).apply {
        isIndeterminate = true
      }
      return HybridNativeActivityIndicator(view, ViewState(view))
    }
  }
}
