export const INVENTORY_PIN = "102026";
export const INVENTORY_ACCESS_KEY = "inventoryAccessGranted";
export const INVENTORY_ACCESS_EVENT = "inventory-access-granted";

export function grantInventoryAccess() {
  sessionStorage.setItem(INVENTORY_ACCESS_KEY, "true");
  window.dispatchEvent(new Event(INVENTORY_ACCESS_EVENT));
}

export function isInventoryPath(pathname) {
  const normalizedPath = pathname.replace(/\/+$/, "") || "/";
  return [
    "/product",
    "/package-management",
    "/ammunition-management",
  ].includes(normalizedPath);
}
