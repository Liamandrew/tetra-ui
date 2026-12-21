internal import NitroLayout
internal import NitroModules
internal import NitroUIRenderer
internal import UIKit

final class HybridNativeSegmentedControl: HybridNativeSegmentedControlSpec {
  typealias AllowedChildrenType = Never

  let view: UISegmentedControl
  let layoutNode: LayoutNode
  var parentReference: (any HybridViewSpec)?
  var gestureRecognizers: [any HybridGestureRecognizerSpec] = []

  private var isUpdatingFromNative = false

  var onChange: (any Callback<Double, Void>)?

  var values: [String] = [] {
    didSet {
      guard values != oldValue else { return }
      rebuildSegments()
    }
  }

  var selectedIndex: Double = 0 {
    didSet {
      guard !isUpdatingFromNative else { return }
      applySelectedIndex()
    }
  }

  var disabled: Bool = false {
    didSet {
      view.isEnabled = !disabled
    }
  }

  var tintColor: Double? {
    didSet {
      view.selectedSegmentTintColor = tintColor.map { UIColor(rgba: UInt32($0)) }
    }
  }

  override init() throws {
    let control = UISegmentedControl()
    self.view = control
    self.layoutNode = LayoutNode(measure: { width, widthMode, height, heightMode in
      let intrinsic = control.sizeThatFits(.zero)
      let resolvedWidth = widthMode == NLMeasureExactly ? width : Float(intrinsic.width)
      let resolvedHeight = heightMode == NLMeasureExactly ? height : Float(max(intrinsic.height, 32))
      return NLSize(width: resolvedWidth, height: resolvedHeight)
    })
    try super.init()

    control.addAction(
      UIAction { [weak self] _ in
        guard let self else { return }
        let idx = Double(self.view.selectedSegmentIndex)
        self.isUpdatingFromNative = true
        self.selectedIndex = idx
        self.isUpdatingFromNative = false
        if let callback = self.onChange {
          do {
            try callback.callSync(idx)
          } catch {
            UIErrorHandler.report(error)
          }
        }
      },
      for: .valueChanged
    )
  }

  private func rebuildSegments() {
    view.removeAllSegments()
    for (index, title) in values.enumerated() {
      view.insertSegment(withTitle: title, at: index, animated: false)
    }
    applySelectedIndex()
    layoutNode.markDirty()
  }

  private func applySelectedIndex() {
    let idx = Int(selectedIndex)
    if idx >= 0 && idx < view.numberOfSegments {
      if view.selectedSegmentIndex != idx {
        view.selectedSegmentIndex = idx
      }
    } else {
      view.selectedSegmentIndex = UISegmentedControl.noSegment
    }
  }
}
