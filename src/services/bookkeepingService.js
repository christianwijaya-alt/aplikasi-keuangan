import { supabase } from "../lib/supabaseClient";

export async function validateOwnerAccess(accessId) {
  const { data, error } = await supabase.rpc("validate_owner_access", {
    p_access_id: accessId,
  });

  if (error) throw error;
  return data === true;
}

export async function fetchBookkeepingData(monthStart, monthEnd) {
  const [customerResult, orderResult, productionResult] = await Promise.all([
    supabase.from("customers").select("id, name").order("name"),
    supabase
      .from("orders")
      .select("id, customer_id, order_date, quantity, product_type, is_complete")
      .gte("order_date", monthStart)
      .lte("order_date", monthEnd)
      .order("order_date"),
    supabase
      .from("productions")
      .select("id, production_date, quantity, product_type, is_complete")
      .gte("production_date", monthStart)
      .lte("production_date", monthEnd)
      .order("production_date"),
  ]);

  const failures = [
    customerResult.error,
    orderResult.error,
    productionResult.error,
  ].filter(Boolean);

  if (failures.length > 0) {
    throw new Error(
      failures.map((error) => error.message).join("; "),
    );
  }

  return {
    customers: customerResult.data || [],
    orders: orderResult.data || [],
    productions: productionResult.data || [],
  };
}

export async function mutateBookkeeping({
  accessId,
  entity,
  action,
  id,
  data,
}) {
  const { error } = await supabase.rpc("mutate_bookkeeping", {
    p_access_id: accessId,
    p_entity: entity,
    p_action: action,
    p_id: id,
    p_data: data,
  });

  if (error) throw error;
}
