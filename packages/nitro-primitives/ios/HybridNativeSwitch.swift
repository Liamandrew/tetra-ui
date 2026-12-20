internal import NitroLayout
internal import NitroModules
internal import NitroUIRenderer
internal import UIKit

final class HybridNativeSwitch: HybridNativeSwitchSpec {
  typealias AllowedChildrenType = Never

  let view: UISwitch
  let layoutNode: LayoutNode
  var parentReference: (any HybridViewSpec)?
  var gestureRecognizers: [any HybridGestureRecognizerSpec] = []

  private var isUpdatingFromNative = false
  private var hasInitializedValue = false

  var onValueChange: (any Callback<Bool, Void>)?

  var value: Bool = false {
    didSet {
      guard !isUpdatingFromNative else { return }
      let shouldAnimate = hasInitializedValue && view.window != nil
      hasInitializedValue = true
      if view.isOn != value {
        view.setOn(value, animated: shouldAnimate)
      }
    }
  }

  var disabled: Bool = false {
    didSet {
      view.isEnabled = !disabled
    }
  }

  var onTintColor: Double? {
    didSet {
      view.onTintColor = onTintColor.map { UIColor(rgba: UInt32($0)) }
    }
  }

  var thumbTintColor: Double? {
    didSet {
      view.thumbTintColor = thumbTintColor.map { UIColor(rgba: UInt32($0)) }
    }
  }

  override init() throws {
    let switchView = UISwitch()
    self.view = switchView
    self.layoutNode = LayoutNode(measure: { _, _, _, _ in
      let size = switchView.sizeThatFits(.zero)
      return NLSize(width: Float(size.width), height: Float(size.height))
    })
    try super.init()
    switchView.addAction(
      UIAction { [weak self] _ in
        guard let self else { return }
        self.isUpdatingFromNative = true
        self.value = self.view.isOn
        self.isUpdatingFromNative = false
        if let onValueChange = self.onValueChange {
          do {
            try onValueChange.callSync(self.view.isOn)
          } catch {
            UIErrorHandler.report(error)
          }
        }
      },
      for: .valueChanged
    )
  }
}
