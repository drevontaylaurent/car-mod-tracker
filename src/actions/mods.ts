"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types/actions";
import {
  MOD_CATEGORIES,
  MOD_STATUSES,
  type Mod,
  type ModInsert,
  type ModStatus,
  type ModUpdate,
} from "@/types/database";
import type { GarageModSummary } from "@/types/garage";
import { normalizePurchaseUrl } from "@/lib/purchase-url";
import { readCost, readEnum, readInstallDate, readNewMod, readText } from "@/lib/mod-input";
import { MAX_QUICK_MODS, quickModFormData } from "@/lib/quick-mod";
import type { QuickModResult } from "@/types/quick-mod";

type ModFormState = ActionResult<Mod> | undefined;
type SupabaseClient = Awaited<ReturnType<typeof createClient>>;
type AuthContext = { supabase: SupabaseClient; userId: string };
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function getAuthContext(): Promise<ActionResult<AuthContext>> {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    console.error("Could not verify the current user for a mod action.", error);
    return { success: false, error: "Unable to verify your session. Please try again." };
  }

  if (!user) {
    return { success: false, error: "Sign in to manage vehicle modifications." };
  }

  return { success: true, data: { supabase, userId: user.id } };
}

async function verifyVehicleOwnership(
  supabase: SupabaseClient,
  vehicleId: string,
  userId: string,
): Promise<ActionResult<null>> {
  const { data, error } = await supabase
    .from("vehicles")
    .select("id")
    .eq("id", vehicleId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("Could not verify vehicle ownership for a mod action.", error);
    return { success: false, error: "Could not verify this vehicle. Please try again." };
  }

  if (!data) {
    return { success: false, error: "Vehicle not found in your garage." };
  }

  return { success: true, data: null };
}

async function getOwnedModVehicleId(
  supabase: SupabaseClient,
  modId: string,
  userId: string,
): Promise<ActionResult<string>> {
  const { data: mod, error } = await supabase
    .from("mods")
    .select("vehicle_id")
    .eq("id", modId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("Could not load modification ownership.", error);
    return { success: false, error: "Could not verify this modification. Please try again." };
  }

  if (!mod) {
    return { success: false, error: "Modification not found." };
  }

  const ownership = await verifyVehicleOwnership(supabase, mod.vehicle_id, userId);
  if (!ownership.success) {
    return ownership;
  }

  return { success: true, data: mod.vehicle_id };
}

function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}

function isModStatus(value: string): value is ModStatus {
  return MOD_STATUSES.some((status) => status === value);
}

export async function getVehicleMods(
  vehicleId: string,
): Promise<ActionResult<Mod[]>> {
  if (typeof vehicleId !== "string" || !isUuid(vehicleId.trim())) {
    return { success: false, error: "Vehicle not found in your garage." };
  }

  try {
    const auth = await getAuthContext();
    if (!auth.success) {
      return auth;
    }

    const ownership = await verifyVehicleOwnership(
      auth.data.supabase,
      vehicleId.trim(),
      auth.data.userId,
    );
    if (!ownership.success) {
      return ownership;
    }

    const { data, error } = await auth.data.supabase
      .from("mods")
      .select("*")
      .eq("vehicle_id", vehicleId.trim())
      .eq("user_id", auth.data.userId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Could not load vehicle modifications.", error);
      if (error.code === "PGRST205" || error.code === "42P01") {
        return {
          success: false,
          error: "Modification storage is unavailable. Check the mods database migration.",
        };
      }
      return { success: false, error: "Could not load modifications. Please try again." };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Modification lookup failed.", error);
    return { success: false, error: "Could not load modifications. Please try again." };
  }
}

export async function getGarageModSummaries(): Promise<
  ActionResult<GarageModSummary[]>
> {
  try {
    const auth = await getAuthContext();
    if (!auth.success) {
      return { success: false, error: auth.error };
    }

    const { data, error } = await auth.data.supabase
      .from("mods")
      .select("vehicle_id,status,cost")
      .eq("user_id", auth.data.userId);

    if (error) {
      console.error("Could not load garage modification summaries.", error);
      return {
        success: false,
        error: "Modification summaries are unavailable. Please try again.",
      };
    }

    const summaries = new Map<string, GarageModSummary>();

    for (const mod of data) {
      let summary = summaries.get(mod.vehicle_id);
      if (!summary) {
        summary = {
          vehicleId: mod.vehicle_id,
          totalModCount: 0,
          installedCount: 0,
          orderedCount: 0,
          wishlistCount: 0,
          installedCost: 0,
          orderedCost: 0,
          wishlistCost: 0,
          plannedCost: 0,
        };
        summaries.set(mod.vehicle_id, summary);
      }

      summary.totalModCount += 1;
      if (mod.status === "Installed") {
        summary.installedCount += 1;
        summary.installedCost += mod.cost;
      } else if (mod.status === "Ordered") {
        summary.orderedCount += 1;
        summary.orderedCost += mod.cost;
      } else {
        summary.wishlistCount += 1;
        summary.wishlistCost += mod.cost;
      }
      summary.plannedCost = summary.orderedCost + summary.wishlistCost;
    }

    return { success: true, data: Array.from(summaries.values()) };
  } catch (error) {
    console.error("Garage modification summary lookup failed.", error);
    return {
      success: false,
      error: "Modification summaries are unavailable. Please try again.",
    };
  }
}

export async function createMod(
  _previousState: ModFormState,
  formData: FormData,
): Promise<ActionResult<Mod>> {
  const vehicleIdValue = formData.get("vehicleId");
  if (typeof vehicleIdValue !== "string" || !isUuid(vehicleIdValue.trim())) {
    return { success: false, error: "Select a valid vehicle." };
  }

  const details = readNewMod(formData);
  if (!details.success) return details;

  try {
    const auth = await getAuthContext();
    if (!auth.success) {
      return auth;
    }

    const vehicleId = vehicleIdValue.trim();
    const ownership = await verifyVehicleOwnership(
      auth.data.supabase,
      vehicleId,
      auth.data.userId,
    );
    if (!ownership.success) {
      return ownership;
    }

    const { data, error } = await auth.data.supabase
      .from("mods")
      .insert({
        vehicle_id: vehicleId,
        user_id: auth.data.userId,
        ...details.data,
      } satisfies ModInsert)
      .select("*")
      .single();

    if (error) {
      console.error("Could not create vehicle modification.", error);
      return { success: false, error: "Could not save this modification. Please try again." };
    }

    revalidatePath("/garage");
    revalidatePath(`/garage/${vehicleId}`);
    return { success: true, data };
  } catch (error) {
    console.error("Modification creation failed.", error);
    return { success: false, error: "Could not save this modification. Please try again." };
  }
}

export async function createModsBatch(
  vehicleIdValue: string,
  drafts: unknown,
): Promise<QuickModResult> {
  if (typeof vehicleIdValue !== "string" || !isUuid(vehicleIdValue.trim())) {
    return { success: false, error: "Select a valid vehicle." };
  }
  if (!Array.isArray(drafts) || drafts.length < 1 || drafts.length > MAX_QUICK_MODS) {
    return { success: false, error: `Add between 1 and ${MAX_QUICK_MODS} modifications.` };
  }

  const ids = new Set<string>();
  const validated: Array<{ id: string; details: Omit<ModInsert, "id" | "vehicle_id" | "user_id"> }> = [];
  for (const [index, draft] of drafts.entries()) {
    if (
      !draft || typeof draft !== "object" || !("id" in draft) ||
      typeof draft.id !== "string" || !isUuid(draft.id) || ids.has(draft.id)
    ) {
      return { success: false, index, error: "Invalid modification draft. Start a new draft." };
    }
    ids.add(draft.id);
    const formData = quickModFormData(draft);
    if (!formData) {
      return { success: false, index, error: "Enter valid modification details." };
    }
    const details = readNewMod(formData);
    if (!details.success) return { ...details, index };
    validated.push({ id: draft.id, details: details.data });
  }

  try {
    const auth = await getAuthContext();
    if (!auth.success) return auth;
    const vehicleId = vehicleIdValue.trim();
    const ownership = await verifyVehicleOwnership(auth.data.supabase, vehicleId, auth.data.userId);
    if (!ownership.success) return ownership;

    const rows = validated.map(({ id, details }) => ({
      ...details,
      id,
      vehicle_id: vehicleId,
      user_id: auth.data.userId,
    } satisfies ModInsert));
    const { error } = await auth.data.supabase.from("mods").insert(rows);

    if (error) {
      if (error.code !== "23505") {
        console.error("Could not save modification batch.", { code: error.code });
        if (/^[0-9A-Z]{5}$/.test(error.code)) {
          return { success: false, error: "Could not save the modifications. Review the details and try again." };
        }
        return { success: false, uncertain: true, error: "The save result could not be confirmed. Retry this batch or check Mod Inventory before starting over." };
      }

      const { data: existing, error: lookupError } = await auth.data.supabase
        .from("mods")
        .select("*")
        .eq("vehicle_id", vehicleId)
        .eq("user_id", auth.data.userId)
        .in("id", Array.from(ids));

      if (lookupError) {
        console.error("Could not verify modification batch retry.", { code: lookupError.code });
        return { success: false, uncertain: true, error: "Could not verify this batch. Please retry or check Mod Inventory before starting over." };
      }
      const matches = existing.length === rows.length && rows.every((row) => {
        const saved = existing.find((mod) => mod.id === row.id);
        return saved &&
          saved.part_name === row.part_name &&
          saved.brand === row.brand &&
          saved.category === row.category &&
          saved.status === row.status &&
          saved.cost === row.cost &&
          saved.install_date === row.install_date &&
          saved.notes === row.notes &&
          saved.purchase_url === row.purchase_url;
      });
      if (!matches) {
        return {
          success: false,
          uncertain: true,
          error: "This batch may have already been saved or changed. Check Mod Inventory before trying again.",
        };
      }
    }

    revalidatePath("/garage");
    revalidatePath(`/garage/${vehicleId}`);
    return { success: true };
  } catch (error) {
    console.error("Modification batch creation failed.", error);
    return {
      success: false,
      uncertain: true,
      error: "The save result could not be confirmed. Retry this batch or check Mod Inventory before starting over.",
    };
  }
}

export async function updateMod(
  _previousState: ModFormState,
  formData: FormData,
): Promise<ActionResult<Mod>> {
  const modIdValue = formData.get("modId");
  if (typeof modIdValue !== "string" || !isUuid(modIdValue.trim())) {
    return { success: false, error: "Modification not found." };
  }

  const partName = readText(formData, "part_name", "Part name", 150, true);
  const brand = readText(formData, "brand", "Brand", 100, false);
  const category = readEnum(formData, "category", "Category", MOD_CATEGORIES);
  const status = readEnum(formData, "status", "Status", MOD_STATUSES);
  const cost = readCost(formData);
  const installDate = readInstallDate(formData);
  const notes = readText(formData, "notes", "Notes", 2000, false);
  const purchaseUrl = normalizePurchaseUrl(formData.get("purchase_url"));

  if (!partName.success) return partName;
  if (!brand.success) return brand;
  if (!category.success) return category;
  if (!status.success) return status;
  if (!cost.success) return cost;
  if (!installDate.success) return installDate;
  if (!notes.success) return notes;
  if (!purchaseUrl.success) return purchaseUrl;

  try {
    const auth = await getAuthContext();
    if (!auth.success) {
      return auth;
    }

    const id = modIdValue.trim();
    const ownership = await getOwnedModVehicleId(
      auth.data.supabase,
      id,
      auth.data.userId,
    );
    if (!ownership.success) {
      return ownership;
    }

    const { data, error } = await auth.data.supabase
      .from("mods")
      .update({
        part_name: partName.data,
        brand: brand.data,
        category: category.data,
        status: status.data,
        cost: cost.data,
        install_date: installDate.data,
        notes: notes.data,
        purchase_url: purchaseUrl.data,
        updated_at: new Date().toISOString(),
      } satisfies ModUpdate)
      .eq("id", id)
      .eq("vehicle_id", ownership.data)
      .eq("user_id", auth.data.userId)
      .select("*")
      .maybeSingle();

    if (error) {
      console.error("Could not update vehicle modification.", error);
      return { success: false, error: "Could not save this modification. Please try again." };
    }
    if (!data) {
      return { success: false, error: "Modification not found." };
    }

    revalidatePath("/garage");
    revalidatePath(`/garage/${ownership.data}`);
    return { success: true, data };
  } catch (error) {
    console.error("Modification update failed.", error);
    return { success: false, error: "Could not save this modification. Please try again." };
  }
}

export async function updateModStatus(
  modId: string,
  status: string,
): Promise<ActionResult<Mod>> {
  if (typeof modId !== "string" || !isUuid(modId.trim())) {
    return { success: false, error: "Modification not found." };
  }
  if (typeof status !== "string" || !isModStatus(status)) {
    return { success: false, error: "Choose a valid modification status." };
  }

  try {
    const auth = await getAuthContext();
    if (!auth.success) {
      return auth;
    }

    const id = modId.trim();
    const ownership = await getOwnedModVehicleId(
      auth.data.supabase,
      id,
      auth.data.userId,
    );
    if (!ownership.success) {
      return ownership;
    }

    const { data, error } = await auth.data.supabase
      .from("mods")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id)
      .eq("vehicle_id", ownership.data)
      .eq("user_id", auth.data.userId)
      .select("*")
      .maybeSingle();

    if (error) {
      console.error("Could not update modification status.", error);
      return { success: false, error: "Could not update this status. Please try again." };
    }
    if (!data) {
      return { success: false, error: "Modification not found." };
    }

    revalidatePath(`/garage/${ownership.data}`);
    return { success: true, data };
  } catch (error) {
    console.error("Modification status update failed.", error);
    return { success: false, error: "Could not update this status. Please try again." };
  }
}

export async function updateModPurchaseUrl(
  modId: string,
  purchaseUrl: string,
): Promise<ActionResult<Mod>> {
  if (typeof modId !== "string" || !isUuid(modId.trim())) {
    return { success: false, error: "Modification not found." };
  }
  const normalized = normalizePurchaseUrl(purchaseUrl);
  if (!normalized.success) {
    return normalized;
  }

  try {
    const auth = await getAuthContext();
    if (!auth.success) {
      return auth;
    }

    const id = modId.trim();
    const ownership = await getOwnedModVehicleId(
      auth.data.supabase,
      id,
      auth.data.userId,
    );
    if (!ownership.success) {
      return ownership;
    }

    const { data, error } = await auth.data.supabase
      .from("mods")
      .update({
        purchase_url: normalized.data,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("vehicle_id", ownership.data)
      .eq("user_id", auth.data.userId)
      .select("*")
      .maybeSingle();

    if (error) {
      console.error("Could not update modification purchase link.", error);
      return { success: false, error: "Could not save this link. Please try again." };
    }
    if (!data) {
      return { success: false, error: "Modification not found." };
    }

    revalidatePath(`/garage/${ownership.data}`);
    return { success: true, data };
  } catch (error) {
    console.error("Modification purchase link update failed.", error);
    return { success: false, error: "Could not save this link. Please try again." };
  }
}

export async function deleteMod(modId: string): Promise<ActionResult<null>> {
  if (typeof modId !== "string" || !isUuid(modId.trim())) {
    return { success: false, error: "Modification not found." };
  }

  try {
    const auth = await getAuthContext();
    if (!auth.success) {
      return auth;
    }

    const id = modId.trim();
    const ownership = await getOwnedModVehicleId(
      auth.data.supabase,
      id,
      auth.data.userId,
    );
    if (!ownership.success) {
      return ownership;
    }

    const { data, error } = await auth.data.supabase
      .from("mods")
      .delete()
      .eq("id", id)
      .eq("vehicle_id", ownership.data)
      .eq("user_id", auth.data.userId)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error("Could not delete vehicle modification.", error);
      return { success: false, error: "Could not delete this modification. Please try again." };
    }
    if (!data) {
      return { success: false, error: "Modification not found." };
    }

    revalidatePath(`/garage/${ownership.data}`);
    return { success: true, data: null };
  } catch (error) {
    console.error("Modification deletion failed.", error);
    return { success: false, error: "Could not delete this modification. Please try again." };
  }
}
