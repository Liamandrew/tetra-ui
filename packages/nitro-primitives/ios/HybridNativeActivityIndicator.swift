internal import NitroLayout
internal import NitroModules
internal import NitroUIRenderer
internal import UIKit

final class HybridNativeActivityIndicator: HybridNativeActivityIndicatorSpec {
  typealias AllowedChildrenType = Never

  let view: UIActivityIndicatorView
  let layoutNode: LayoutNode
  var parentReference: (any HybridViewSpec)?
  var gestureRecognizers: [any HybridGestureRecognizerSpec] = []

  var animating: Bool = true {
    didSet {
      if animating {
        view.startAnimating()
      } else {
        view.stopAnimating()
      }
    }
  }

  var size: ActivityIndicatorSize = .small {
    didSet {
      view.style = size == .large ? .large : .medium
      layoutNode.markDirty()
    }
  }

  var color: Double? {
    didSet {
      view.color = color.map { UIColor(rgba: UInt32($0)) }
    }
  }

  override init() throws {
    let indicator = UIActivityIndicatorView(style: .medium)
    indicator.hidesWhenStopped = true
    indicator.startAnimating()
    self.view = indicator
    self.layoutNode = LayoutNode(measure: { _, _, _, _ in
      let size = indicator.sizeThatFits(.zero)
      return NLSize(width: Float(size.width), height: Float(size.height))
    })
    try super.init()
  }
}
