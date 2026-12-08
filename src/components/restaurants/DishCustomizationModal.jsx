"use client";

import { useEffect, useState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { formatCurrency } from "@/utils/format";

export function DishCustomizationModal({
  item,
  restaurant,
  orderType = "delivery",
  open,
  onClose,
}) {
  const addItem = useCartStore((s) => s.addItem);
  const addToast = useUIStore((s) => s.addToast);

  const [selectedVariation, setSelectedVariation] = useState(null);
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [selectedGroupOptions, setSelectedGroupOptions] = useState({});
  const [selectedRemovables, setSelectedRemovables] = useState([]);
  const [note, setNote] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!open || !item) return;
    Promise.resolve().then(() => {
      setSelectedVariation(item.variations?.[0] || null);
      setSelectedAddons([]);
      setSelectedGroupOptions({});
      setSelectedRemovables([]);
      setNote("");
      setQuantity(1);
    });
  }, [open, item]);

  const optionGroups = Array.isArray(item?.optionGroups)
    ? item.optionGroups
    : [];

  let groupValidationError = null;
  for (const grp of optionGroups) {
    const min = Number(grp.minSelect ?? (grp.isRequired ? 1 : 0));
    const count = (selectedGroupOptions[grp.id] || []).length;
    if (count < min) {
      groupValidationError = `Please select at least ${min} option${min > 1 ? "s" : ""} for "${grp.name}".`;
      break;
    }
  }

  if (!item || !restaurant) return null;

  const isClosed = !restaurant.isOpen;
  const basePrice =
    selectedVariation?.price != null
      ? Number(selectedVariation.price)
      : Number(item.price ?? 0);

  const groupOptionsFlat = Object.values(selectedGroupOptions).flat();
  const addonsTotal = [...selectedAddons, ...groupOptionsFlat].reduce(
    (sum, a) => sum + Number(a.price || 0),
    0
  );
  const unitPrice = basePrice + addonsTotal;

  const toggleAddon = (addon) => {
    setSelectedAddons((prev) =>
      prev.some((a) => a.id === addon.id)
        ? prev.filter((a) => a.id !== addon.id)
        : [...prev, addon]
    );
  };

  const toggleGroupOption = (grp, opt) => {
    const max = Number(grp.maxSelect ?? 99);
    setSelectedGroupOptions((prev) => {
      const current = prev[grp.id] || [];
      const exists = current.some((o) => o.id === opt.id);
      if (exists) {
        return { ...prev, [grp.id]: current.filter((o) => o.id !== opt.id) };
      }
      if (max === 1) {
        return { ...prev, [grp.id]: [opt] };
      }
      if (current.length >= max) {
        addToast(`You can select at most ${max} option(s) for ${grp.name}.`, "info");
        return prev;
      }
      return { ...prev, [grp.id]: [...current, opt] };
    });
  };

  const toggleRemovable = (remName) => {
    setSelectedRemovables((prev) =>
      prev.includes(remName)
        ? prev.filter((r) => r !== remName)
        : [...prev, remName]
    );
  };

  const handleAdd = () => {
    if (isClosed || groupValidationError) return;
    addItem({
      item_id: item.id,
      variation_id: selectedVariation?.id ?? null,
      variation_name: selectedVariation?.name ?? null,
      quantity,
      addons: [...selectedAddons, ...groupOptionsFlat],
      removables: selectedRemovables,
      note: note.trim(),
      name: item.name,
      photo: item.photo,
      unit_price: unitPrice,
      restaurant_id: restaurant.id,
      restaurant_name: restaurant.name,
    });
    addToast(`${item.name} added to cart`, "success");
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={item.name}
      subtitle={restaurant.name}
      maxWidth="max-w-lg"
      bottomSheetOnMobile
    >
      <div className="space-y-4">
        {item.photo && (
          <div className="h-44 w-full overflow-hidden rounded-2xl bg-bg">
            <img
              src={item.photo}
              alt={item.name}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        {item.description && (
          <p className="text-xs text-muted leading-relaxed">{item.description}</p>
        )}

        {/* Variations */}
        {item.variations?.length > 0 && (
          <div className="space-y-2 border-t border-border pt-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wide text-text">
                Choose Portion / Size
              </h4>
              <span className="rounded-full bg-pinkSoft px-2 py-0.5 text-[10px] font-bold text-primary">
                Required
              </span>
            </div>
            <div className="space-y-1.5">
              {item.variations.map((v) => {
                const checked = selectedVariation?.id === v.id;
                return (
                  <label
                    key={v.id}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs cursor-pointer transition-colors ${
                      checked
                        ? "border-primary bg-pinkSoft/40 font-semibold"
                        : "border-border bg-surface hover:border-primary/40"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="variation"
                        checked={checked}
                        onChange={() => setSelectedVariation(v)}
                        className="accent-primary"
                      />
                      {v.name}
                    </span>
                    <span className="font-bold text-text">
                      {formatCurrency(v.price)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {/* Option Groups (min/max rules from menu_get.php) */}
        {optionGroups.map((grp) => {
          const min = Number(grp.minSelect ?? (grp.isRequired ? 1 : 0));
          const max = Number(grp.maxSelect ?? 0);
          const selected = selectedGroupOptions[grp.id] || [];
          return (
            <div key={grp.id} className="space-y-2 border-t border-border pt-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wide text-text">
                  {grp.name}
                </h4>
                <span className="rounded-full bg-bg px-2 py-0.5 text-[10px] font-bold text-muted border border-border">
                  {min > 0 ? `Min ${min}` : "Optional"}
                  {max > 0 ? ` • Max ${max}` : ""}
                </span>
              </div>
              <div className="space-y-1.5">
                {(grp.options || []).map((opt) => {
                  const checked = selected.some((o) => o.id === opt.id);
                  return (
                    <label
                      key={opt.id}
                      className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs cursor-pointer transition-colors ${
                        checked
                          ? "border-primary bg-pinkSoft/40 font-semibold"
                          : "border-border bg-surface hover:border-primary/40"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleGroupOption(grp, opt)}
                          className="accent-primary"
                        />
                        {opt.name}
                      </span>
                      {Number(opt.price || 0) > 0 && (
                        <span className="font-semibold text-primary">
                          + {formatCurrency(opt.price)}
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Add-ons */}
        {item.addons?.length > 0 && (
          <div className="space-y-2 border-t border-border pt-3">
            <h4 className="text-xs font-bold uppercase tracking-wide text-text">
              Add-ons (Optional)
            </h4>
            <div className="space-y-1.5">
              {item.addons.map((addon) => {
                const checked = selectedAddons.some((a) => a.id === addon.id);
                return (
                  <label
                    key={addon.id}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs cursor-pointer transition-colors ${
                      checked
                        ? "border-primary bg-pinkSoft/40 font-semibold"
                        : "border-border bg-surface hover:border-primary/40"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAddon(addon)}
                        className="accent-primary"
                      />
                      {addon.name}
                    </span>
                    <span className="font-semibold text-primary">
                      + {formatCurrency(addon.price)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {/* Removables */}
        {item.removables?.length > 0 && (
          <div className="space-y-2 border-t border-border pt-3">
            <h4 className="text-xs font-bold uppercase tracking-wide text-text">
              Remove Ingredients
            </h4>
            <div className="flex flex-wrap gap-2">
              {item.removables.map((rem) => {
                const name = typeof rem === "string" ? rem : rem.name;
                const active = selectedRemovables.includes(name);
                return (
                  <button
                    key={rem.id || name}
                    type="button"
                    onClick={() => toggleRemovable(name)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      active
                        ? "border-primary bg-pinkSoft text-primary"
                        : "border-border bg-bg text-text hover:border-primary/40"
                    }`}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Special Note */}
        <div className="space-y-1.5 border-t border-border pt-3">
          <label className="block text-xs font-bold uppercase tracking-wide text-text">
            Special Note
          </label>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Less spicy, extra raita on the side..."
            className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text placeholder:text-muted focus:border-primary focus:bg-surface focus:outline-none"
          />
        </div>

        {groupValidationError && (
          <p className="text-xs font-medium text-error">{groupValidationError}</p>
        )}

        {/* Quantity + Add to cart (Est.) */}
        <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
          <div className="flex items-center gap-2 rounded-xl border border-border bg-bg p-1">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface text-text hover:bg-pinkSoft/60"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-6 text-center text-sm font-bold text-text">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Increase quantity"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface text-text hover:bg-pinkSoft/60"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={isClosed || Boolean(groupValidationError)}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-xs font-bold text-white shadow-sm hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>
              {isClosed
                ? "Restaurant Closed"
                : `Add to cart · ${formatCurrency(unitPrice * quantity)} (Est.)`}
            </span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
