internal import Foundation
internal import NitroLayout
internal import NitroModules
internal import NitroUIRenderer
internal import UIKit

private final class NativeTextFieldDelegate: NSObject, UITextFieldDelegate {
  var onDidBeginEditing: (() -> Void)?
  var onDidEndEditing: (() -> Void)?

  func textFieldDidBeginEditing(_ textField: UITextField) {
    onDidBeginEditing?()
  }

  func textFieldDidEndEditing(_ textField: UITextField) {
    onDidEndEditing?()
  }
}

final class HybridNativeTextInput: HybridNativeTextInputSpec {
  typealias AllowedChildrenType = Never

  let view: UITextField
  let layoutNode: LayoutNode
  var parentReference: (any HybridViewSpec)?
  var gestureRecognizers: [any HybridGestureRecognizerSpec] = []

  private let delegateProxy = NativeTextFieldDelegate()

  var onChangeText: (any Callback<String, Void>)?
  var onFocus: (any Callback<(), Void>)?
  var onBlur: (any Callback<(), Void>)?

  var text: String {
    return view.text ?? ""
  }

  var isFocused: Bool {
    return view.isFirstResponder
  }

  var placeholder: String? {
    didSet { updatePlaceholder() }
  }

  var placeholderColor: Double? {
    didSet { updatePlaceholder() }
  }

  var textColor: Double? {
    didSet {
      view.textColor = textColor.map { UIColor(rgba: UInt32($0)) } ?? .label
    }
  }

  var fontSize: Double? {
    didSet {
      let size = CGFloat(fontSize ?? 16)
      view.font = .systemFont(ofSize: size)
      layoutNode.markDirty()
    }
  }

  var disabled: Bool = false {
    didSet {
      view.isEnabled = !disabled
    }
  }

  var secureTextEntry: Bool = false {
    didSet {
      view.isSecureTextEntry = secureTextEntry
    }
  }

  override init() throws {
    let textField = UITextField()
    textField.borderStyle = .none
    textField.backgroundColor = .clear
    textField.font = .systemFont(ofSize: 16)
    self.view = textField
    self.layoutNode = LayoutNode(measure: { width, widthMode, height, heightMode in
      let maxWidth: CGFloat = widthMode == NLMeasureUndefined ? .greatestFiniteMagnitude : CGFloat(width)
      let maxHeight: CGFloat = heightMode == NLMeasureUndefined ? .greatestFiniteMagnitude : CGFloat(height)
      let fitting = textField.sizeThatFits(CGSize(width: maxWidth, height: maxHeight))
      let resolvedWidth = widthMode == NLMeasureExactly ? width : Float(fitting.width)
      let resolvedHeight = heightMode == NLMeasureExactly ? height : Float(max(fitting.height, 22))
      return NLSize(width: resolvedWidth, height: resolvedHeight)
    })
    try super.init()

    delegateProxy.onDidBeginEditing = { [weak self] in
      guard let callback = self?.onFocus else { return }
      do {
        try callback.callSync(())
      } catch {
        UIErrorHandler.report(error)
      }
    }
    delegateProxy.onDidEndEditing = { [weak self] in
      guard let callback = self?.onBlur else { return }
      do {
        try callback.callSync(())
      } catch {
        UIErrorHandler.report(error)
      }
    }
    textField.delegate = delegateProxy

    textField.addAction(
      UIAction { [weak self] _ in
        guard let self, let callback = self.onChangeText else { return }
        do {
          try callback.callSync(self.view.text ?? "")
        } catch {
          UIErrorHandler.report(error)
        }
      },
      for: .editingChanged
    )
  }

  func setText(text: String) throws {
    if view.text != text {
      view.text = text
    }
  }

  func focus() throws -> Bool {
    return view.becomeFirstResponder()
  }

  func blur() throws -> Bool {
    return view.resignFirstResponder()
  }

  private func updatePlaceholder() {
    guard let placeholder else {
      view.attributedPlaceholder = nil
      view.placeholder = nil
      return
    }
    if let placeholderColor {
      let color = UIColor(rgba: UInt32(placeholderColor))
      view.attributedPlaceholder = NSAttributedString(
        string: placeholder,
        attributes: [.foregroundColor: color]
      )
    } else {
      view.attributedPlaceholder = nil
      view.placeholder = placeholder
    }
  }
}
