package com.margelo.nitro.tetraprimitives

import android.graphics.Color
import android.text.Editable
import android.text.InputType
import android.text.TextWatcher
import android.util.TypedValue
import android.widget.EditText
import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState

private fun inputRgbaToArgb(rgba: Double): Int {
  val value = rgba.toLong() and 0xFFFFFFFFL
  val r = ((value shr 24) and 0xFFL).toInt()
  val g = ((value shr 16) and 0xFFL).toInt()
  val b = ((value shr 8) and 0xFFL).toInt()
  val a = (value and 0xFFL).toInt()
  return (a shl 24) or (r shl 16) or (g shl 8) or b
}

class HybridNativeTextInput
private constructor(
  private val editText: EditText,
  override val nativeState: ViewState,
) : HybridNativeTextInputSpec(), NativeView, ViewOperations by nativeState {
  private var isApplyingText = false

  override var onChangeText: ((String) -> Unit)? = null
  override var onFocus: (() -> Unit)? = null
  override var onBlur: (() -> Unit)? = null

  override val text: String
    get() = editText.text?.toString() ?: ""

  override val isFocused: Boolean
    get() = editText.isFocused

  override var placeholder: String? = null
    set(next) {
      field = next
      editText.hint = next
    }

  override var placeholderColor: Double? = null
    set(next) {
      field = next
      if (next != null) {
        editText.setHintTextColor(inputRgbaToArgb(next))
      }
    }

  override var textColor: Double? = null
    set(next) {
      field = next
      if (next != null) {
        editText.setTextColor(inputRgbaToArgb(next))
      }
    }

  override var fontSize: Double? = null
    set(next) {
      field = next
      editText.setTextSize(TypedValue.COMPLEX_UNIT_SP, (next ?: 16.0).toFloat())
    }

  override var disabled: Boolean = false
    set(next) {
      field = next
      editText.isEnabled = !next
    }

  override var secureTextEntry: Boolean = false
    set(next) {
      field = next
      editText.inputType = if (next) {
        InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD
      } else {
        InputType.TYPE_CLASS_TEXT
      }
    }

  init {
    nativeState.bind(this)
    editText.setOnFocusChangeListener { _, hasFocus ->
      if (hasFocus) {
        onFocus?.invoke()
      } else {
        onBlur?.invoke()
      }
    }
    editText.addTextChangedListener(object : TextWatcher {
      override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
      override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {}
      override fun afterTextChanged(s: Editable?) {
        if (!isApplyingText) {
          onChangeText?.invoke(s?.toString() ?: "")
        }
      }
    })
  }

  override fun setText(text: String) {
    if (editText.text?.toString() != text) {
      isApplyingText = true
      editText.setText(text)
      editText.setSelection(text.length)
      isApplyingText = false
    }
  }

  override fun focus(): Boolean = editText.requestFocus()

  override fun blur(): Boolean {
    editText.clearFocus()
    return !editText.isFocused
  }

  companion object : HybridNativeTextInputSpec.Companion {
    override fun constructor(): HybridNativeTextInput {
      val view = EditText(AndroidHost.context).apply {
        background = null
        setBackgroundColor(Color.TRANSPARENT)
        setPadding(0, 0, 0, 0)
        isSingleLine = true
      }
      return HybridNativeTextInput(view, ViewState(view))
    }
  }
}
