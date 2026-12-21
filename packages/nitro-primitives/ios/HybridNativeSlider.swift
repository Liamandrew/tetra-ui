internal import Foundation
internal import NitroLayout
internal import NitroModules
internal import NitroUIRenderer
internal import UIKit

final class HybridNativeSlider: HybridNativeSliderSpec {
  typealias AllowedChildrenType = Never

  let view: UISlider
  let layoutNode: LayoutNode
  var parentReference: (any HybridViewSpec)?
  var gestureRecognizers: [any HybridGestureRecognizerSpec] = []

  private var isUpdatingFromNative = false

  var onValueChange: (any Callback<Double, Void>)?

  var min: Double = 0 {
    didSet {
      view.minimumValue = Float(min)
      applyValue()
    }
  }

  var max: Double = 100 {
    didSet {
      view.maximumValue = Float(max)
      applyValue()
    }
  }

  var step: Double = 1

  var value: Double = 0 {
    didSet {
      guard !isUpdatingFromNative else { return }
      applyValue()
    }
  }

  var disabled: Bool = false {
    didSet {
      view.isEnabled = !disabled
    }
  }

  var tintColor: Double? {
    didSet {
      view.minimumTrackTintColor = tintColor.map { UIColor(rgba: UInt32($0)) }
    }
  }

  override init() throws {
    let slider = UISlider()
    slider.minimumValue = 0
    slider.maximumValue = 100
    self.view = slider
    self.layoutNode = LayoutNode(measure: { width, widthMode, height, heightMode in
      let intrinsic = slider.sizeThatFits(.zero)
      let resolvedWidth = widthMode == NLMeasureExactly ? width : Float(intrinsic.width)
      let resolvedHeight = heightMode == NLMeasureExactly ? height : Float(intrinsic.height)
      return NLSize(width: resolvedWidth, height: resolvedHeight)
    })
    try super.init()

    slider.addAction(
      UIAction { [weak self] _ in
        guard let self else { return }
        let raw = Double(self.view.value)
        let snapped = self.snap(raw)
        if abs(snapped - self.value) > 1e-6 {
          self.isUpdatingFromNative = true
          self.value = snapped
          self.isUpdatingFromNative = false
          if let callback = self.onValueChange {
            do {
              try callback.callSync(snapped)
            } catch {
              UIErrorHandler.report(error)
            }
          }
        }
      },
      for: .valueChanged
    )
  }

  private func snap(_ raw: Double) -> Double {
    let clamped = Swift.min(Swift.max(raw, min), max)
    guard step > 0 else { return clamped }
    let steps = ((clamped - min) / step).rounded()
    return Swift.min(Swift.max(min + steps * step, min), max)
  }

  private func applyValue() {
    let clamped = Float(Swift.min(Swift.max(value, min), max))
    if abs(view.value - clamped) > 1e-5 {
      view.value = clamped
    }
  }
}
