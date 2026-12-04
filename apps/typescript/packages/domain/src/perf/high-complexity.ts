export function routeShipment(
  express: boolean,
  refrigerated: boolean,
  hazmat: boolean,
  international: boolean,
  signature: boolean,
  region: string,
): string {
  if (express) {
    if (refrigerated) {
      return hazmat ? "express-cold-hazmat" : "express-cold";
    }
    if (international) {
      return signature ? "express-intl-signed" : "express-intl";
    }
    return "express-standard";
  }
  switch (region) {
    case "west":
      if (hazmat) {
        return refrigerated ? "ground-west-hazmat-cold" : "ground-west-hazmat";
      }
      return signature ? "ground-west-signed" : "ground-west";
    case "east":
      return international ? "ground-east-intl" : "ground-east";
    default:
      return refrigerated ? "ground-default-cold" : "ground-default";
  }
}