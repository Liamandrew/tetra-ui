internal import NitroModules
internal import NitroUIRenderer
internal import UIKit

final class HybridHeaderActions: HybridHeaderActionsSpec {
  static func setRightBarButton(
    viewController: any HybridViewControllerSpec,
    sfSymbol: String,
    accessibilityLabel: String,
    onPress: any Callback<(), Void>
  ) throws {
    guard let host = viewController as? HybridViewController else { return }
    let image = UIImage(systemName: sfSymbol)
    let action = UIAction { _ in
      do {
        try onPress.callSync(())
      } catch {
        UIErrorHandler.report(error)
      }
    }
    let item = UIBarButtonItem(title: nil, image: image, primaryAction: action)
    item.accessibilityLabel = accessibilityLabel
    host.viewController.navigationItem.rightBarButtonItem = item
  }

  static func clearRightBarButton(
    viewController: any HybridViewControllerSpec
  ) throws {
    guard let host = viewController as? HybridViewController else { return }
    host.viewController.navigationItem.rightBarButtonItem = nil
  }
}
