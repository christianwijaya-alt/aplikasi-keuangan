export function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatQuantity(quantity) {
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 2,
  }).format(Number(quantity));
}

export function productLabel(isPremium) {
  return isPremium ? "Premium" : "Standar";
}

export function getEditorForm(type, date, item) {
  if (type === "customer") {
    return { name: item?.name || "" };
  }

  if (type === "order") {
    return {
      customer_id: item?.customer_id ? String(item.customer_id) : "",
      date: item?.order_date || date,
      quantity: item?.quantity ?? "",
      product_type: item?.product_type ? "premium" : "standard",
      is_complete: item?.is_complete ?? false,
    };
  }

  return {
    date: item?.production_date || date,
    quantity: item?.quantity ?? "",
    product_type: item?.product_type ? "premium" : "standard",
    is_complete: item?.is_complete ?? false,
  };
}

export function getSlidesPerView(width) {
  if (width >= 1200) return 1;
  if (width >= 1024) return 4;
  if (width >= 768) return 3;
  return 2;
}
