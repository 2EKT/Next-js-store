import { type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/security/auth";
import { saveValidatedUpload, type UploadFolder } from "@/lib/security/uploads";
import { ok, fail, handleApiError } from "@/lib/api-response";

const VALID_FOLDERS = new Set<UploadFolder>([
  "categories",
  "products",
  "shadecards",
  "pdfs",
  "avatars",
]);

export async function POST(request: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) return fail("Unauthorized", 401);

    const formData = await request.formData();
    const file = formData.get("file");
    const folder = String(formData.get("folder") ?? "products") as UploadFolder;
    const kind = formData.get("kind") === "pdf" ? "pdf" : "image";

    if (!(file instanceof File)) {
      return fail("No file uploaded", 400);
    }
    if (!VALID_FOLDERS.has(folder)) {
      return fail("Invalid upload destination", 400);
    }

    const url = await saveValidatedUpload(file, folder, kind);
    return ok({ url }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
