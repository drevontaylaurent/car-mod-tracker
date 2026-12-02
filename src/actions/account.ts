"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { VEHICLE_PHOTO_BUCKET } from "@/lib/vehicle-media-constants";
import type { AuthFormState } from "@/types/auth";

type AdminClient = ReturnType<typeof createAdminClient>;

const DELETE_FAILURE_MESSAGE =
  "We couldn't fully delete your account. Some uploaded photos may already have been removed. Please try again or contact support.";
const PAGE_SIZE = 100;

async function listFilePaths(
  admin: AdminClient,
  folder: string,
): Promise<string[]> {
  const bucket = admin.storage.from(VEHICLE_PHOTO_BUCKET);
  const filePaths: string[] = [];

  for (let offset = 0; ; offset += PAGE_SIZE) {
    const { data, error } = await bucket.list(folder, {
      limit: PAGE_SIZE,
      offset,
    });

    if (error) throw error;

    for (const entry of data) {
      const path = `${folder}/${entry.name}`;
      if (entry.id) {
        filePaths.push(path);
      } else {
        filePaths.push(...(await listFilePaths(admin, path)));
      }
    }

    if (data.length < PAGE_SIZE) return filePaths;
  }
}

async function removeUserPhotos(admin: AdminClient, userId: string) {
  const filePaths = await listFilePaths(admin, userId);

  for (let index = 0; index < filePaths.length; index += PAGE_SIZE) {
    const { error } = await admin.storage
      .from(VEHICLE_PHOTO_BUCKET)
      .remove(filePaths.slice(index, index + PAGE_SIZE));

    if (error) throw error;
  }
}

function logDeleteFailure(stage: "storage" | "auth", error: unknown) {
  const details = error as { name?: string; status?: number; code?: string };
  console.error("Account deletion failed.", {
    stage,
    category: details?.name ?? "UnknownError",
    status: details?.status,
    code: details?.code,
  });
}

export async function deleteAccount(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  if (formData.get("confirmation") !== "DELETE") {
    return { success: false, error: "Type DELETE to confirm account deletion." };
  }

  let userId: string;

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return { success: false, error: "Your session has expired. Sign in again." };
    }

    userId = user.id;
  } catch (error) {
    logDeleteFailure("auth", error);
    return { success: false, error: DELETE_FAILURE_MESSAGE };
  }

  let admin: AdminClient;

  try {
    admin = createAdminClient();
    await removeUserPhotos(admin, userId);
  } catch (error) {
    logDeleteFailure("storage", error);
    return { success: false, error: DELETE_FAILURE_MESSAGE };
  }

  try {
    const { error } = await admin.auth.admin.deleteUser(userId);

    if (error) {
      logDeleteFailure("auth", error);
      return { success: false, error: DELETE_FAILURE_MESSAGE };
    }
  } catch (error) {
    logDeleteFailure("auth", error);
    return { success: false, error: DELETE_FAILURE_MESSAGE };
  }

  try {
    const supabase = await createClient();
    await supabase.auth.signOut({ scope: "local" });
    (await cookies()).delete("password-recovery-session");
  } catch (error) {
    logDeleteFailure("auth", error);
  }

  redirect("/login");
}
