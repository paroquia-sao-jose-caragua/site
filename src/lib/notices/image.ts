import { apiBaseUrl } from "@/lib/api/utils/api";

export function getNoticeImageUrl(imageId?: string | null): string {
  if (!imageId) return "";
  if (
    imageId.startsWith("http://") ||
    imageId.startsWith("https://") ||
    imageId.startsWith("/")
  ) {
    return imageId;
  }
  return `${apiBaseUrl}/attachments/${imageId}`;
}
