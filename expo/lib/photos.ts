import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

export interface PickedPhoto {
  uri: string;
  base64: string;
  contentType: "image/jpeg" | "image/png" | "image/webp";
}

// The picker's native half reaches a phone only after the app updates itself; until then the import would close the app.
const available = Platform.OS === "web" || requireOptionalNativeModule("ExponentImagePicker") !== null;

export const photosAvailable = available;

/** Opens the photo library and returns one compressed photo, or null when the person cancels or refuses access. */
export async function pickPhoto(): Promise<PickedPhoto | null> {
  if (!available) return null;
  const ImagePicker = require("expo-image-picker") as typeof import("expo-image-picker");
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    quality: 0.5,
    base64: true,
    allowsEditing: false,
  });
  if (result.canceled) return null;
  const asset = result.assets[0];
  if (!asset?.base64) return null;
  const mime = asset.mimeType === "image/png" || asset.mimeType === "image/webp" ? asset.mimeType : "image/jpeg";
  return { uri: asset.uri, base64: asset.base64, contentType: mime };
}